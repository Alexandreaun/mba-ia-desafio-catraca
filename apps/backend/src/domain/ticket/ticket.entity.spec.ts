import { describe, expect, it } from "vitest";
import { Ticket, type TicketStatus } from "./ticket.entity";

function ticket(status: TicketStatus): Ticket {
  return Ticket.restore({
    id: "a1b2c3d4-0000-4000-8000-000000000001",
    eventId: "a1b2c3d4-0000-4000-8000-000000000002",
    code: "PEND0001",
    status,
    pricePaidCents: 3000,
    buyer: { participantId: null, buyerEmail: "ana.compradora@example.com" },
    checkedIn: false,
  });
}

describe("Ticket", () => {
  it("starts pending and occupying a seat", () => {
    const created = Ticket.create({ eventId: "e", code: "ABCD1234", pricePaidCents: 3000, buyer: { participantId: "p", buyerEmail: null } });

    expect([created.status, created.isOccupying, created.checkedIn]).toEqual(["PENDING", true, false]);
    expect([created.code, created.eventId, created.pricePaidCents, created.buyer.participantId]).toEqual(["ABCD1234", "e", 3000, "p"]);
    expect(created.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("settles only from pending", () => {
    const approved = ticket("PENDING");
    const declined = ticket("PENDING");

    expect(approved.settle(true)).toBe(true);
    expect(declined.settle(false)).toBe(true);
    expect([approved.status, declined.status, declined.isOccupying]).toEqual(["CONFIRMED", "DECLINED", false]);
  });

  it("settle ignores ticket already cancelled or refunded", () => {
    for (const status of ["CANCELLED", "REFUNDED"] as const) {
      const late = ticket(status);
      expect(late.settle(true)).toBe(false);
      expect(late.status).toBe(status);
    }
  });

  it("cancels with the event: confirmed refunded, pending cancelled, declined untouched", () => {
    expect(ticket("CONFIRMED").cancelWithEvent()).toBe("REFUNDED");
    expect(ticket("PENDING").cancelWithEvent()).toBe("CANCELLED");
    expect(ticket("DECLINED").cancelWithEvent()).toBeNull();
    expect(() => JSON.stringify(ticket("PENDING"))).toThrow();
  });
});
