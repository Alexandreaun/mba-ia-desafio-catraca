import { beforeEach, describe, expect, it } from "vitest";
import { EventAlreadyCancelledError, EventNotFoundError, EventNotPublishedError } from "@/domain/event/errors";
import { FakeClock } from "../../../tests/_shared/fakes/fake-clock";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { FakeUnitOfWork } from "../../../tests/_shared/fakes/fake-unit-of-work";
import { addEvent, addTicket, NOW, ORG_A, ORG_B } from "../../../tests/_shared/builders/event-entity.builder";
import { CancelEventUseCase } from "./cancel-event.usecase";

describe("CancelEventUseCase", () => {
  let store: FakeEventStore;
  let uow: FakeUnitOfWork;
  let useCase: CancelEventUseCase;

  beforeEach(() => {
    store = new FakeEventStore();
    uow = new FakeUnitOfWork();
    useCase = new CancelEventUseCase(uow, store.events, store.tickets, new FakeClock(NOW));
  });

  it("cancels pending and refunds confirmed in the same transaction", async () => {
    const event = await addEvent(store);
    await addTicket(store, event.id, "CONFIRMED", "CONF0001");
    await addTicket(store, event.id, "CONFIRMED", "CONF0002");
    await addTicket(store, event.id, "PENDING", "PEND0001");
    await addTicket(store, event.id, "DECLINED", "RECU0001");

    const output = await useCase.execute({ actor: ORG_A, eventId: event.id });

    expect(output).toEqual({ event: expect.objectContaining({ status: "CANCELLED", occupiedSeats: 0, availableSeats: 0 }), cancelledTickets: 1, refundedTickets: 2 });
    expect(store.tickets.byEvent(event.id).map((ticket) => ticket.status)).toEqual(["REFUNDED", "REFUNDED", "CANCELLED", "DECLINED"]);
    expect(uow.runs).toBe(1);
  });

  it("blocks cancel of cancelled and draft events and hides foreign events", async () => {
    const cancelled = await addEvent(store, { status: "CANCELLED" });
    const draft = await addEvent(store, { status: "DRAFT" });

    await expect(useCase.execute({ actor: ORG_A, eventId: cancelled.id })).rejects.toBeInstanceOf(EventAlreadyCancelledError);
    await expect(useCase.execute({ actor: ORG_A, eventId: draft.id })).rejects.toBeInstanceOf(EventNotPublishedError);
    await expect(useCase.execute({ actor: ORG_B, eventId: draft.id })).rejects.toBeInstanceOf(EventNotFoundError);
  });
});
