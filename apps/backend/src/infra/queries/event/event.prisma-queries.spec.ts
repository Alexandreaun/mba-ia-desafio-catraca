import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { seedAccounts } from "../../../../prisma/seed";
import { createTestPrisma, resetDatabase } from "../../../../tests/_shared/db";
import { seedEventScenario, type EventScenario } from "../../../../tests/_shared/builders/event-scenario.builder";
import { EventPrismaQueries } from "./event.prisma-queries";

const prisma = createTestPrisma();
const queries = new EventPrismaQueries(prisma);
let scenario: EventScenario;

describe("EventPrismaQueries", () => {
  beforeEach(async () => {
    await resetDatabase(prisma);
    await seedAccounts(prisma);
    scenario = await seedEventScenario(prisma);
  });
  afterAll(() => prisma.$disconnect());

  it("lists only the organizer events by start date with occupied and available seats", async () => {
    const events = await queries.listByOrganizer(scenario.orgA);

    expect(events.map((event) => event.name)).toEqual(["Forró Vencido", "Domingo de Choro", "Noite Autoral", "Carnaval no Balcão"]);
    expect(events[1]).toMatchObject({ status: "PUBLISHED", capacity: 10, occupiedSeats: 3, availableSeats: 7 });
    expect(events[2]).toMatchObject({ status: "CANCELLED", occupiedSeats: 0, availableSeats: 0 });
  });

  it("details an event with owner and ticket counts", async () => {
    const detail = await queries.detailById(scenario.evtPublicado);

    expect(detail).toMatchObject({ organizerId: scenario.orgA, tickets: { confirmed: 2, pending: 1 }, event: { name: "Domingo de Choro" } });
    expect(await queries.detailById("abc")).toBeNull();
    expect(await queries.detailById("00000000-0000-0000-0000-000000000000")).toBeNull();
  });

  it("on-sale catalog lists only published events with available seats", async () => {
    const catalog = await queries.listOnSale();

    expect(catalog.map((event) => event.name)).toEqual(["Domingo de Choro", "Oficina de Pandeiro"]);
    expect(catalog[0]).toEqual({
      id: scenario.evtPublicado,
      name: "Domingo de Choro",
      startsAt: expect.any(String),
      venue: "Bar do Nilo, São Paulo",
      priceCents: 3000,
      capacity: 10,
      availableSeats: 7,
    });
  });

  it("finds on-sale events by id and returns null otherwise", async () => {
    expect((await queries.findOnSaleById(scenario.evtOrgB))?.availableSeats).toBe(20);
    for (const id of [scenario.evtRascunho, scenario.evtCancelado, "00000000-0000-0000-0000-000000000000", "abc"]) {
      expect(await queries.findOnSaleById(id)).toBeNull();
    }
  });
});
