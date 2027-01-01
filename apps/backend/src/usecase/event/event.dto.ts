import type { PageInput } from "@/domain/_shared/pagination";
import type { Event, EventDetails } from "@/domain/event/event.entity";
import type { OrganizerEventItem } from "@/domain/event/event.queries";
import { assertOwnedBy, type Actor } from "@/domain/access/actor.vo";
import { EventNotFoundError } from "@/domain/event/errors";
import { EventId } from "@/domain/event/event-id.vo";
import type { EventRepository } from "@/domain/event/event.repository";

/** Same `event` object in every organizer response. */
export type EventOutput = OrganizerEventItem;

export type EventFormInput = EventDetails & { actor: Actor | undefined };

export type EventTargetInput = { actor: Actor | undefined; eventId: string };

export function toEventOutput(event: Event, occupiedSeats: number): EventOutput {
  return {
    id: event.id,
    name: event.name,
    startsAt: event.startsAt.toISOString(),
    venue: event.venue,
    capacity: event.capacity,
    priceCents: event.priceCents,
    status: event.status,
    occupiedSeats,
    availableSeats: event.availableSeats(occupiedSeats),
  };
}

/** Without a page the whole list is returned; lists here are small (one organizer, one catalog). */
export function slicePage<T>(items: T[], page: PageInput | undefined): T[] {
  if (!page) return items;
  const start = (page.page - 1) * page.pageSize;
  return items.slice(start, start + page.pageSize);
}

export function toDetails(input: EventDetails): EventDetails {
  return { name: input.name, startsAt: input.startsAt, venue: input.venue, capacity: input.capacity, priceCents: input.priceCents };
}

/**
 * Loads the event with its row locked (caller must be inside a UnitOfWork).
 * Missing, malformed and foreign ids all raise the same not-found error.
 */
export async function lockOwnedEvent(events: EventRepository, eventId: string, actorId: string): Promise<Event> {
  const event = await events.findByIdForUpdate(EventId.from(eventId).value);
  if (!event) throw new EventNotFoundError(eventId);
  assertOwnedBy(event.organizerId, actorId, new EventNotFoundError(eventId));
  return event;
}
