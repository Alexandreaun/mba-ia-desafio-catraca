import { beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError } from "@/domain/_shared/errors";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { addEvent, addTicket, ORG_A, ORG_B, PARTICIPANT } from "../../../tests/_shared/builders/event-entity.builder";
import { ListOrganizerEventsUseCase } from "./list-organizer-events.usecase";

describe("ListOrganizerEventsUseCase", () => {
  let store: FakeEventStore;
  let useCase: ListOrganizerEventsUseCase;

  beforeEach(() => {
    store = new FakeEventStore();
    useCase = new ListOrganizerEventsUseCase(store.queries);
  });

  it("lists only the actor events ordered by start, with seats", async () => {
    const later = await addEvent(store, { name: "Carnaval", startsInDays: 30, status: "DRAFT" });
    const sooner = await addEvent(store, { name: "Choro", startsInDays: 20 });
    await addEvent(store, { organizerId: ORG_B.id, name: "Pandeiro" });
    await addTicket(store, sooner.id, "PENDING", "PEND0001");

    const { events } = await useCase.execute({ actor: ORG_A });

    expect(events.map((event) => [event.id, event.occupiedSeats, event.availableSeats])).toEqual([[sooner.id, 1, 9], [later.id, 0, 10]]);
    expect((await useCase.execute({ actor: ORG_A, page: { page: 2, pageSize: 1 } })).events.map((event) => event.id)).toEqual([later.id]);
  });

  it("forbids participants", async () => {
    await expect(useCase.execute({ actor: PARTICIPANT })).rejects.toBeInstanceOf(ForbiddenError);
  });
});
