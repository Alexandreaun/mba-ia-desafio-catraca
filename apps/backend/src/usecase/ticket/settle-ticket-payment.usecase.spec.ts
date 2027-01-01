import { beforeEach, describe, expect, it } from "vitest";
import { TicketNotFoundError } from "@/domain/ticket/errors";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { addEvent, addTicket } from "../../../tests/_shared/builders/event-entity.builder";
import { SettleTicketPaymentUseCase } from "./settle-ticket-payment.usecase";

describe("SettleTicketPaymentUseCase", () => {
  let store: FakeEventStore;
  let useCase: SettleTicketPaymentUseCase;

  beforeEach(() => {
    store = new FakeEventStore();
    useCase = new SettleTicketPaymentUseCase(store.tickets);
  });

  it("approval confirms a pending ticket", async () => {
    const event = await addEvent(store);
    const ticket = await addTicket(store, event.id, "PENDING", "PEND0001");

    expect(await useCase.execute({ ticketId: ticket.id, approved: true })).toEqual({ status: "CONFIRMED", applied: true });
  });

  it("settle declined releases the seat", async () => {
    const event = await addEvent(store);
    const ticket = await addTicket(store, event.id, "PENDING", "PEND0001");

    await useCase.execute({ ticketId: ticket.id, approved: false });

    expect(await store.tickets.countOccupiedByEvent(event.id)).toBe(0);
    expect((await store.queries.findOnSaleById(event.id))?.availableSeats).toBe(10);
  });

  it("settle ignores ticket already cancelled or refunded", async () => {
    const event = await addEvent(store);
    const cancelled = await addTicket(store, event.id, "CANCELLED", "PEND0001");
    const refunded = await addTicket(store, event.id, "REFUNDED", "CONF0001");

    expect(await useCase.execute({ ticketId: cancelled.id, approved: true })).toEqual({ status: "CANCELLED", applied: false });
    expect(await useCase.execute({ ticketId: refunded.id, approved: false })).toEqual({ status: "REFUNDED", applied: false });
  });

  it("raises for a missing ticket", async () => {
    await expect(useCase.execute({ ticketId: "00000000-0000-0000-0000-000000000000", approved: true })).rejects.toBeInstanceOf(TicketNotFoundError);
  });
});
