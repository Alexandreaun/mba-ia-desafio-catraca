import { describe, expect, it } from "vitest";
import { Event } from "@/domain/event/event.entity";
import { Ticket } from "@/domain/ticket/ticket.entity";
import { EventInMemoryRepository } from "@/infra/repository/event/event.in-memory-repository";
import { TicketInMemoryRepository } from "@/infra/repository/ticket/ticket.in-memory-repository";
import { EventInMemoryQueries } from "./event.in-memory-queries";

const NOW = new Date("2027-01-01T12:00:00.000Z");
const ORG = "7d1d2c1e-5a9b-4a55-9d0c-1f2e3d4c5b6a";

async function setup() {
  const events = new EventInMemoryRepository();
  const tickets = new TicketInMemoryRepository();
  const published = Event.create({ organizerId: ORG, name: "Domingo de Choro", startsAt: "2027-01-21T20:00:00-03:00", venue: "Bar do Nilo", capacity: 10, priceCents: 3000 }, NOW);
  published.publish(NOW);
  const draft = Event.create({ organizerId: ORG, name: "Carnaval", startsAt: "2027-02-06T16:00:00-03:00", venue: "Bar do Nilo", capacity: 150, priceCents: 3500 }, NOW);
  await events.save(published);
  await events.save(draft);
  const buyer = { participantId: null, buyerEmail: "a@example.com" } as const;
  const confirmed = Ticket.create({ eventId: published.id, code: "CONF0001", pricePaidCents: 3000, buyer });
  confirmed.settle(true);
  await tickets.save(confirmed);
  await tickets.save(Ticket.create({ eventId: published.id, code: "PEND0001", pricePaidCents: 3000, buyer }));
  return { events, tickets, queries: new EventInMemoryQueries(events, tickets), published, draft, confirmed };
}

describe("EventInMemoryQueries", () => {
  it("applies the same seat formula as the database", async () => {
    const { queries, published, draft } = await setup();

    expect((await queries.listByOrganizer(ORG)).map((event) => [event.name, event.occupiedSeats, event.availableSeats])).toEqual([
      ["Domingo de Choro", 2, 8],
      ["Carnaval", 0, 150],
    ]);
    expect((await queries.detailById(published.id))?.tickets).toEqual({ confirmed: 1, pending: 1 });
    expect(await queries.detailById("missing")).toBeNull();
    expect((await queries.listOnSale()).map((event) => event.id)).toEqual([published.id]);
    expect(await queries.findOnSaleById(draft.id)).toBeNull();
  });

  it("cascades, settles and deletes through the in-memory repositories", async () => {
    const { events, tickets, queries, published, confirmed } = await setup();

    expect(await tickets.cancelAllForEvent(published.id)).toEqual({ cancelled: 1, refunded: 1 });
    expect(await tickets.settleIfPending(confirmed.id, "DECLINED")).toBe(false);
    expect(await tickets.settleIfPending("missing", "DECLINED")).toBe(false);
    expect(await tickets.countOccupiedByEvent(published.id)).toBe(0);
    published.cancel(NOW);
    expect((await queries.findOnSaleById(published.id))).toBeNull();
    expect((await events.findByIdForUpdate(published.id))?.status).toBe("CANCELLED");
    await events.delete(published.id);
    await tickets.delete(confirmed.id);
    expect([await events.findById(published.id), await tickets.findById(confirmed.id)]).toEqual([null, null]);
  });
});
