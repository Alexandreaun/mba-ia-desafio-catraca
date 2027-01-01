import { beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError, UnauthenticatedError } from "@/domain/_shared/errors";
import { EventInPastError, InvalidEventError } from "@/domain/event/errors";
import { FakeClock } from "../../../tests/_shared/fakes/fake-clock";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { daysFromNow, form, NOW, ORG_A, PARTICIPANT } from "../../../tests/_shared/builders/event-entity.builder";
import { CreateEventUseCase } from "./create-event.usecase";

describe("CreateEventUseCase", () => {
  let store: FakeEventStore;
  let useCase: CreateEventUseCase;

  beforeEach(() => {
    store = new FakeEventStore();
    useCase = new CreateEventUseCase(store.events, new FakeClock(NOW));
  });

  it("creates event as draft owned by the organizer", async () => {
    const { event } = await useCase.execute({ actor: ORG_A, ...form() });

    expect(event).toMatchObject({ name: "Forró no Balcão", status: "DRAFT", capacity: 80, priceCents: 2500, occupiedSeats: 0, availableSeats: 80 });
    expect((await store.events.findById(event.id))?.organizerId).toBe(ORG_A.id);
  });

  it("rejects a start in the past and invalid fields without saving", async () => {
    await expect(useCase.execute({ actor: ORG_A, ...form({ startsAt: daysFromNow(-1) }) })).rejects.toBeInstanceOf(EventInPastError);
    await expect(useCase.execute({ actor: ORG_A, ...form({ capacity: 0 }) })).rejects.toBeInstanceOf(InvalidEventError);
    expect(store.events.all()).toHaveLength(0);
  });

  it("only organizers create", async () => {
    await expect(useCase.execute({ actor: PARTICIPANT, ...form() })).rejects.toBeInstanceOf(ForbiddenError);
    await expect(useCase.execute({ actor: undefined, ...form() })).rejects.toBeInstanceOf(UnauthenticatedError);
  });
});
