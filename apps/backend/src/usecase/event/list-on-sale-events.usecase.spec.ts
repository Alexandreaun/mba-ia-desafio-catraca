import { beforeEach, describe, expect, it } from "vitest";
import { FakeEventStore } from "../../../tests/_shared/fakes/fake-event-store";
import { addEvent, addTicket, ORG_B } from "../../../tests/_shared/builders/event-entity.builder";
import { ListOnSaleEventsUseCase } from "./list-on-sale-events.usecase";

describe("ListOnSaleEventsUseCase", () => {
  let store: FakeEventStore;

  beforeEach(() => {
    store = new FakeEventStore();
  });

  it("on-sale catalog lists only published events with available seats", async () => {
    const published = await addEvent(store);
    const other = await addEvent(store, { organizerId: ORG_B.id, startsInDays: 40, capacity: 20 });
    await addEvent(store, { status: "DRAFT" });
    await addEvent(store, { status: "CANCELLED" });
    await addTicket(store, published.id, "CONFIRMED", "CONF0001");

    const catalog = await new ListOnSaleEventsUseCase(store.queries).execute();

    expect(catalog.map((event) => [event.id, event.availableSeats])).toEqual([[published.id, 9], [other.id, 20]]);
    expect(Object.keys(catalog[0] ?? {}).sort()).toEqual(["availableSeats", "capacity", "id", "name", "priceCents", "startsAt", "venue"]);
  });
});
