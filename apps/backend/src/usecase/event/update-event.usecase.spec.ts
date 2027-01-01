import { beforeEach, describe, expect, it } from "vitest";
import { CapacityBelowOccupiedError, EventCancelledError, EventInPastError, EventNotFoundError } from "@/domain/event/errors";
import type { Event } from "@/domain/event/event.entity";
import { FakeClock } from "../../../tests/_shared/fakes/fake-clock";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { FakeUnitOfWork } from "../../../tests/_shared/fakes/fake-unit-of-work";
import { addEvent, addTicket, daysFromNow, form, NOW, ORG_A, ORG_B } from "../../../tests/_shared/builders/event-entity.builder";
import { UpdateEventUseCase } from "./update-event.usecase";

describe("UpdateEventUseCase", () => {
  let store: FakeEventStore;
  let uow: FakeUnitOfWork;
  let useCase: UpdateEventUseCase;
  let event: Event;

  beforeEach(async () => {
    store = new FakeEventStore();
    uow = new FakeUnitOfWork();
    useCase = new UpdateEventUseCase(uow, store.events, store.tickets, new FakeClock(NOW));
    event = await addEvent(store);
    await addTicket(store, event.id, "CONFIRMED", "CONF0001");
    await addTicket(store, event.id, "CONFIRMED", "CONF0002");
    await addTicket(store, event.id, "PENDING", "PEND0001");
    await addTicket(store, event.id, "DECLINED", "RECU0001");
  });

  it("accepts capacity equal to occupied seats inside a unit of work", async () => {
    const { event: output } = await useCase.execute({ actor: ORG_A, eventId: event.id, ...form({ capacity: 3 }) });

    expect(output).toMatchObject({ capacity: 3, occupiedSeats: 3, availableSeats: 0, status: "PUBLISHED" });
    expect(uow.runs).toBe(1);
  });

  it("blocks capacity below occupied seats", async () => {
    await expect(useCase.execute({ actor: ORG_A, eventId: event.id, ...form({ capacity: 2 }) })).rejects.toBeInstanceOf(CapacityBelowOccupiedError);
    expect((await store.events.findById(event.id))?.capacity).toBe(10);
  });

  it("price change keeps price paid of existing tickets", async () => {
    await useCase.execute({ actor: ORG_A, eventId: event.id, ...form({ priceCents: 4500 }) });

    expect(store.tickets.byEvent(event.id).map((ticket) => ticket.pricePaidCents)).toEqual([3000, 3000, 3000, 3000]);
  });

  it("rejects past start, cancelled event and foreign or malformed ids", async () => {
    const cancelled = await addEvent(store, { status: "CANCELLED" });

    await expect(useCase.execute({ actor: ORG_A, eventId: event.id, ...form({ startsAt: daysFromNow(-1) }) })).rejects.toBeInstanceOf(EventInPastError);
    await expect(useCase.execute({ actor: ORG_A, eventId: cancelled.id, ...form() })).rejects.toBeInstanceOf(EventCancelledError);
    await expect(useCase.execute({ actor: ORG_B, eventId: event.id, ...form() })).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(useCase.execute({ actor: ORG_A, eventId: "abc", ...form() })).rejects.toBeInstanceOf(EventNotFoundError);
    await expect(useCase.execute({ actor: ORG_A, eventId: "00000000-0000-0000-0000-000000000000", ...form() })).rejects.toBeInstanceOf(EventNotFoundError);
  });
});
