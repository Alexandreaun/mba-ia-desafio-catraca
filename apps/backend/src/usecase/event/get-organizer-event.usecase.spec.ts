import { beforeEach, describe, expect, it } from "vitest";
import { EventNotFoundError } from "@/domain/event/errors";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { addEvent, addTicket, ORG_A, ORG_B } from "../../../tests/_shared/builders/event-entity.builder";
import { GetOrganizerEventUseCase } from "./get-organizer-event.usecase";

describe("GetOrganizerEventUseCase", () => {
  let store: FakeEventStore;
  let useCase: GetOrganizerEventUseCase;

  beforeEach(() => {
    store = new FakeEventStore();
    useCase = new GetOrganizerEventUseCase(store.queries);
  });

  it("details the owner event with ticket counts", async () => {
    const event = await addEvent(store);
    await addTicket(store, event.id, "CONFIRMED", "CONF0001");
    await addTicket(store, event.id, "PENDING", "PEND0001");

    const output = await useCase.execute({ actor: ORG_A, eventId: event.id });

    expect(output.event).toMatchObject({ id: event.id, occupiedSeats: 2, availableSeats: 8 });
    expect(output.tickets).toEqual({ confirmed: 1, pending: 1 });
  });

  it("foreign event responds exactly like missing event", async () => {
    const event = await addEvent(store);

    const foreign = await useCase.execute({ actor: ORG_B, eventId: event.id }).catch((error: unknown) => error);
    const missing = await useCase.execute({ actor: ORG_B, eventId: "00000000-0000-0000-0000-000000000000" }).catch((error: unknown) => error);

    expect(foreign).toBeInstanceOf(EventNotFoundError);
    expect(missing).toBeInstanceOf(EventNotFoundError);
    await expect(useCase.execute({ actor: ORG_A, eventId: "abc" })).rejects.toBeInstanceOf(EventNotFoundError);
  });
});
