import { describe, expect, it } from "vitest";
import {
  CapacityBelowOccupiedError,
  EventAlreadyCancelledError,
  EventAlreadyPublishedError,
  EventCancelledError,
  EventInPastError,
  EventNotPublishedError,
  InvalidEventError,
} from "./errors";
import { Event, type EventDetails } from "./event.entity";

const NOW = new Date("2027-01-01T12:00:00.000Z");
const ORGANIZER = "7d1d2c1e-5a9b-4a55-9d0c-1f2e3d4c5b6a";
const details: EventDetails = {
  name: "Domingo de Choro",
  startsAt: "2027-01-21T20:00:00-03:00",
  venue: "Bar do Nilo, São Paulo",
  capacity: 10,
  priceCents: 3000,
};
const past = "2026-12-31T20:00:00-03:00";

function published(): Event {
  const event = Event.create({ ...details, organizerId: ORGANIZER }, NOW);
  event.publish(NOW);
  return event;
}

describe("Event", () => {
  it("creates event as draft", () => {
    const event = Event.create({ ...details, organizerId: ORGANIZER }, NOW);

    expect(event.status).toBe("DRAFT");
    expect(event.availableSeats(0)).toBe(10);
    expect(event.isOwnedBy(ORGANIZER)).toBe(true);
    expect(event.startsAt.toISOString()).toBe("2027-01-21T23:00:00.000Z");
  });

  it("rejects start date in the past on create, edit and publish", () => {
    expect(() => Event.create({ ...details, startsAt: past, organizerId: ORGANIZER }, NOW)).toThrow(EventInPastError);
    expect(() => published().edit({ ...details, startsAt: past }, 0, NOW)).toThrow(EventInPastError);

    const draft = Event.create({ ...details, organizerId: ORGANIZER }, NOW);
    expect(() => draft.publish(new Date("2027-02-01T00:00:00.000Z"))).toThrow(EventInPastError);
    expect(draft.status).toBe("DRAFT");
  });

  it("rejects invalid fields with the received value", () => {
    expect(() => Event.create({ ...details, capacity: 0, organizerId: ORGANIZER }, NOW)).toThrow(InvalidEventError);
    expect(() => Event.create({ ...details, priceCents: 0, organizerId: ORGANIZER }, NOW)).toThrow(/priceCents: 0/);
  });

  it("blocks capacity below occupied seats and accepts capacity equal to occupied seats", () => {
    const event = published();

    expect(() => event.edit({ ...details, capacity: 2 }, 3, NOW)).toThrow(CapacityBelowOccupiedError);
    expect(event.capacity).toBe(10);
    event.edit({ ...details, capacity: 3, priceCents: 4500 }, 3, NOW);
    expect([event.capacity, event.priceCents, event.availableSeats(3)]).toEqual([3, 4500, 0]);
  });

  it("blocks edit and publish of cancelled event", () => {
    const event = published();
    event.cancel(NOW);

    expect(() => event.edit(details, 0, NOW)).toThrow(EventCancelledError);
    expect(() => event.publish(NOW)).toThrow(EventCancelledError);
    expect(event.availableSeats(0)).toBe(0);
    expect(event.cancelledAt).toEqual(NOW);
  });

  it("blocks cancel of cancelled and draft events and republishing", () => {
    const event = published();
    expect(() => event.publish(NOW)).toThrow(EventAlreadyPublishedError);
    event.cancel(NOW);
    expect(() => event.cancel(NOW)).toThrow(EventAlreadyCancelledError);
    expect(() => Event.create({ ...details, organizerId: ORGANIZER }, NOW).cancel(NOW)).toThrow(EventNotPublishedError);
  });

  it("restores without re-running creation rules and refuses serialization", () => {
    const event = Event.restore({
      id: "5f0c1e2d-3b4a-4c5d-8e6f-7a8b9c0d1e2f",
      organizerId: ORGANIZER,
      name: "Forró Vencido",
      venue: "Bar do Nilo",
      startsAt: new Date("2020-01-01T00:00:00.000Z"),
      capacity: 50,
      priceCents: 2000,
      status: "DRAFT",
      publishedAt: null,
      cancelledAt: null,
      createdAt: NOW,
    });

    expect([event.name, event.status, event.publishedAt, event.createdAt]).toEqual(["Forró Vencido", "DRAFT", null, NOW]);
    expect(() => JSON.stringify(event)).toThrow();
  });
});
