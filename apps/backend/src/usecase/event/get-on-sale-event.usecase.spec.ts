import { beforeEach, describe, expect, it } from "vitest";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { addEvent } from "../../../tests/_shared/builders/event-entity.builder";
import { GetOnSaleEventUseCase } from "./get-on-sale-event.usecase";

describe("GetOnSaleEventUseCase", () => {
  let store: FakeEventStore;
  let useCase: GetOnSaleEventUseCase;

  beforeEach(() => {
    store = new FakeEventStore();
    useCase = new GetOnSaleEventUseCase(store.queries);
  });

  it("finds a published event and returns null for draft, cancelled, missing and malformed ids", async () => {
    const published = await addEvent(store);
    const draft = await addEvent(store, { status: "DRAFT" });
    const cancelled = await addEvent(store, { status: "CANCELLED" });

    expect((await useCase.execute({ eventId: published.id }))?.availableSeats).toBe(10);
    for (const eventId of [draft.id, cancelled.id, "00000000-0000-0000-0000-000000000000", "abc"]) {
      expect(await useCase.execute({ eventId })).toBeNull();
    }
  });
});
