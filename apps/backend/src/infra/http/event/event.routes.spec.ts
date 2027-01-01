import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { bootstrap, buildEventServices } from "@/main";
import { seedAccounts } from "../../../../prisma/seed";
import { createTestPrisma, resetDatabase } from "../../../../tests/_shared/db";
import { seedEventScenario, type EventScenario } from "../../../../tests/_shared/builders/event-scenario.builder";

const prisma = createTestPrisma();
const services = buildEventServices(prisma);
const DAY_MS = 86_400_000;
const MISSING = "00000000-0000-0000-0000-000000000000";
let app: FastifyInstance;
let tokens: { ana: string; bruno: string; carla: string };
let scenario: EventScenario;

type Method = "GET" | "POST" | "PUT";

function call(method: Method, url: string, token?: string, payload?: object) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  return app.inject({ method, url, headers, ...(payload ? { payload } : {}) });
}

function url(eventId = "", action = ""): string {
  return `/api/organizer/events${eventId ? `/${eventId}` : ""}${action ? `/${action}` : ""}`;
}

function isoInDays(days: number): string {
  // Offset -03:00, as the web form sends it.
  const date = new Date(Date.now() + days * DAY_MS - 3 * 3_600_000);
  return `${date.toISOString().slice(0, 19)}-03:00`;
}

const createBody = () => ({ name: "Forró no Balcão", startsAt: isoInDays(15), venue: "Bar do Nilo, São Paulo", capacity: 80, priceCents: 2500 });

async function currentBody(eventId: string) {
  const { event } = (await call("GET", url(eventId), tokens.ana)).json<{ event: { name: string; startsAt: string; venue: string; capacity: number; priceCents: number } }>();
  return { name: event.name, startsAt: event.startsAt, venue: event.venue, capacity: event.capacity, priceCents: event.priceCents };
}

async function login(email: string): Promise<string> {
  const response = await app.inject({ method: "POST", url: "/api/auth/login", payload: { email, password: "catraca123" } });
  return response.json<{ token: string }>().token;
}

describe("organizer event routes", () => {
  beforeAll(async () => {
    await resetDatabase(prisma);
    await seedAccounts(prisma);
    app = await bootstrap();
    tokens = { ana: await login("ana@catraca.dev"), bruno: await login("bruno@catraca.dev"), carla: await login("carla@catraca.dev") };
  });
  beforeEach(async () => {
    scenario = await seedEventScenario(prisma);
  });
  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it("lists only the organizer events with seats", async () => {
    const response = await call("GET", url(), tokens.ana);
    const { events } = response.json<{ events: { id: string; status: string; availableSeats: number }[] }>();

    expect(response.statusCode).toBe(200);
    expect(events.map((event) => event.id).sort()).toEqual([scenario.evtRascunho, scenario.evtRascunhoVencido, scenario.evtPublicado, scenario.evtCancelado].sort());
    expect(events.find((event) => event.id === scenario.evtPublicado)).toMatchObject({ status: "PUBLISHED", capacity: 10, occupiedSeats: 3, availableSeats: 7 });
    expect(events.find((event) => event.id === scenario.evtCancelado)).toMatchObject({ status: "CANCELLED", availableSeats: 0 });
  });

  it("creates a draft and keeps the same start instant", async () => {
    const body = createBody();
    const response = await call("POST", url(), tokens.ana, body);

    expect(response.statusCode).toBe(201);
    const { event } = response.json<{ event: { id: string; startsAt: string } }>();
    expect(event).toMatchObject({ name: "Forró no Balcão", venue: "Bar do Nilo, São Paulo", capacity: 80, priceCents: 2500, status: "DRAFT", occupiedSeats: 0, availableSeats: 80 });
    expect(new Date(event.startsAt).getTime()).toBe(new Date(body.startsAt).getTime());
  });

  it("rejects past start and invalid fields without creating", async () => {
    const past = await call("POST", url(), tokens.ana, { ...createBody(), startsAt: isoInDays(-1) });
    expect([past.statusCode, past.json()]).toEqual([422, { error: "event_in_past" }]);

    const { name: _name, ...withoutName } = createBody();
    for (const body of [{ ...createBody(), capacity: 0 }, { ...createBody(), capacity: 2.5 }, { ...createBody(), priceCents: 0 }, withoutName]) {
      const response = await call("POST", url(), tokens.ana, body);
      expect([response.statusCode, response.json()]).toEqual([422, { error: "invalid_request" }]);
    }
    expect(await prisma.event.count({ where: { name: "Forró no Balcão" } })).toBe(0);
  });

  it("only organizers reach the routes", async () => {
    const participant = await call("POST", url(), tokens.carla, createBody());
    const anonymous = await call("POST", url(), undefined, createBody());
    const participantList = await call("GET", url(), tokens.carla);

    expect([participant.statusCode, participant.json()]).toEqual([403, { error: "forbidden" }]);
    expect([anonymous.statusCode, anonymous.json()]).toEqual([401, { error: "unauthenticated" }]);
    expect([participantList.statusCode, participantList.json()]).toEqual([403, { error: "forbidden" }]);
    expect(await prisma.event.count()).toBe(5);
  });

  it("edits capacity down to the occupied seats but not below, and rejects a past start", async () => {
    const base = await currentBody(scenario.evtPublicado);

    const equal = await call("PUT", url(scenario.evtPublicado), tokens.ana, { ...base, name: "Domingo de Choro e Samba", capacity: 3 });
    expect(equal.statusCode).toBe(200);
    expect(equal.json()).toMatchObject({ event: { name: "Domingo de Choro e Samba", capacity: 3, occupiedSeats: 3, availableSeats: 0, status: "PUBLISHED" } });

    const below = await call("PUT", url(scenario.evtPublicado), tokens.ana, { ...base, capacity: 2 });
    expect([below.statusCode, below.json()]).toEqual([409, { error: "capacity_below_occupied" }]);

    const past = await call("PUT", url(scenario.evtPublicado), tokens.ana, { ...base, startsAt: isoInDays(-1) });
    expect([past.statusCode, past.json()]).toEqual([422, { error: "event_in_past" }]);
    expect((await currentBody(scenario.evtPublicado)).startsAt).toBe(base.startsAt);
  });

  it("new price does not change the price paid", async () => {
    const response = await call("PUT", url(scenario.evtPublicado), tokens.ana, { ...(await currentBody(scenario.evtPublicado)), priceCents: 4500 });

    expect(response.json()).toMatchObject({ event: { priceCents: 4500 } });
    const paid = await prisma.ticket.findMany({ where: { id: { in: [scenario.tktConfirmado1, scenario.tktConfirmado2, scenario.tktPendente] } } });
    expect(paid.map((ticket) => ticket.pricePaidCents)).toEqual([3000, 3000, 3000]);
  });

  it("publishes drafts and enforces publish rules", async () => {
    const ok = await call("POST", url(scenario.evtRascunho, "publish"), tokens.ana);
    expect(ok.json()).toMatchObject({ event: { id: scenario.evtRascunho, status: "PUBLISHED", availableSeats: 150 } });

    const expired = await call("POST", url(scenario.evtRascunhoVencido, "publish"), tokens.ana);
    expect([expired.statusCode, expired.json()]).toEqual([422, { error: "event_in_past" }]);

    const again = await call("POST", url(scenario.evtPublicado, "publish"), tokens.ana);
    expect([again.statusCode, again.json()]).toEqual([409, { error: "event_already_published" }]);
  });

  it("cancels with the ticket cascade and drops the event from the catalog", async () => {
    const response = await call("POST", url(scenario.evtPublicado, "cancel"), tokens.ana);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ event: { status: "CANCELLED", occupiedSeats: 0, availableSeats: 0 }, cancelledTickets: 1, refundedTickets: 2 });
    const statuses = await prisma.ticket.findMany({ where: { eventId: scenario.evtPublicado }, orderBy: { code: "asc" }, select: { status: true } });
    expect(statuses.map((ticket) => ticket.status)).toEqual(["REFUNDED", "REFUNDED", "CANCELLED", "DECLINED"]);
    expect(await services.getOnSaleEvent.execute({ eventId: scenario.evtPublicado })).toBeNull();
    expect((await services.listOnSaleEvents.execute()).map((event) => event.id)).not.toContain(scenario.evtPublicado);
    expect(await services.settleTicketPayment.execute({ ticketId: scenario.tktPendente, approved: true })).toEqual({ status: "CANCELLED", applied: false });
    expect(await services.settleTicketPayment.execute({ ticketId: scenario.tktConfirmado1, approved: false })).toEqual({ status: "REFUNDED", applied: false });
  });

  it("cancelled events cannot be edited, republished or cancelled again; drafts cannot be cancelled", async () => {
    const edit = await call("PUT", url(scenario.evtCancelado), tokens.ana, { name: "Noite Autoral de Volta", startsAt: isoInDays(25), venue: "Garagem Lagoinha, Belo Horizonte", capacity: 100, priceCents: 3000 });
    const publish = await call("POST", url(scenario.evtCancelado, "publish"), tokens.ana);
    const cancel = await call("POST", url(scenario.evtCancelado, "cancel"), tokens.ana);
    const draft = await call("POST", url(scenario.evtRascunho, "cancel"), tokens.ana);

    expect([edit.statusCode, edit.json()]).toEqual([409, { error: "event_cancelled" }]);
    expect([publish.statusCode, publish.json()]).toEqual([409, { error: "event_cancelled" }]);
    expect([cancel.statusCode, cancel.json()]).toEqual([409, { error: "event_already_cancelled" }]);
    expect([draft.statusCode, draft.json()]).toEqual([409, { error: "event_not_published" }]);
    expect((await currentBody(scenario.evtCancelado)).name).toBe("Noite Autoral");
  });

  it("foreign event responds exactly like missing event", async () => {
    const foreign = await call("GET", url(scenario.evtPublicado), tokens.bruno);
    const missing = await call("GET", url(MISSING), tokens.bruno);
    const malformed = await call("GET", url("abc"), tokens.bruno);

    expect([foreign.statusCode, foreign.body]).toEqual([404, JSON.stringify({ error: "event_not_found" })]);
    expect([missing.statusCode, missing.body]).toEqual([foreign.statusCode, foreign.body]);
    expect([malformed.statusCode, malformed.body]).toEqual([foreign.statusCode, foreign.body]);
    const body = await currentBody(scenario.evtPublicado);
    for (const response of [
      await call("PUT", url(scenario.evtPublicado), tokens.bruno, { ...body, capacity: 3 }),
      await call("POST", url(scenario.evtPublicado, "publish"), tokens.bruno),
      await call("POST", url(scenario.evtPublicado, "cancel"), tokens.bruno),
    ]) {
      expect([response.statusCode, response.json()]).toEqual([404, { error: "event_not_found" }]);
    }
    expect(await currentBody(scenario.evtPublicado)).toMatchObject({ capacity: 10 });
  });

  it("details the event with ticket counts for the cancellation confirmation", async () => {
    const response = await call("GET", url(scenario.evtPublicado), tokens.ana);

    expect(response.json()).toMatchObject({ event: { name: "Domingo de Choro", occupiedSeats: 3 }, tickets: { confirmed: 2, pending: 1 } });
  });
});
