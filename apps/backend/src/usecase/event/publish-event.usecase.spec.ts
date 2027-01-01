import { beforeEach, describe, expect, it } from "vitest";
import { EventAlreadyPublishedError, EventCancelledError, EventInPastError, EventNotFoundError } from "@/domain/event/errors";
import { FakeClock } from "../../../tests/_shared/fakes/fake-clock";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { FakeUnitOfWork } from "../../../tests/_shared/fakes/fake-unit-of-work";
import { addEvent, NOW, ORG_A, ORG_B } from "../../../tests/_shared/builders/event-entity.builder";
import { PublishEventUseCase } from "./publish-event.usecase";

describe("PublishEventUseCase", () => {
  let store: FakeEventStore;
  let useCase: PublishEventUseCase;

  beforeEach(() => {
    store = new FakeEventStore();
    useCase = new PublishEventUseCase(new FakeUnitOfWork(), store.events, store.tickets, new FakeClock(NOW));
  });

  it("publishes a draft", async () => {
    const draft = await addEvent(store, { status: "DRAFT", capacity: 150 });

    const { event } = await useCase.execute({ actor: ORG_A, eventId: draft.id });

    expect(event).toMatchObject({ id: draft.id, status: "PUBLISHED", availableSeats: 150 });
  });

  it("blocks a draft whose start already passed, published, cancelled and foreign events", async () => {
    const expired = await addEvent(store, { status: "DRAFT", startsInDays: -1 });
    const published = await addEvent(store);
    const cancelled = await addEvent(store, { status: "CANCELLED" });

    await expect(useCase.execute({ actor: ORG_A, eventId: expired.id })).rejects.toBeInstanceOf(EventInPastError);
    expect((await store.events.findById(expired.id))?.status).toBe("DRAFT");
    await expect(useCase.execute({ actor: ORG_A, eventId: published.id })).rejects.toBeInstanceOf(EventAlreadyPublishedError);
    await expect(useCase.execute({ actor: ORG_A, eventId: cancelled.id })).rejects.toBeInstanceOf(EventCancelledError);
    await expect(useCase.execute({ actor: ORG_B, eventId: published.id })).rejects.toBeInstanceOf(EventNotFoundError);
  });
});
