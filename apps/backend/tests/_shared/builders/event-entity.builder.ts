import { Actor } from "@/domain/access/actor.vo";
import { Event } from "@/domain/event/event.entity";
import type { EventStatusValue } from "@/domain/event/event-status.vo";
import { Ticket, type TicketStatus } from "@/domain/ticket/ticket.entity";
import type { EventRepository } from "@/domain/event/event.repository";
import type { TicketRepository } from "@/domain/ticket/ticket.repository";

export const NOW = new Date("2027-01-01T12:00:00.000Z");
export const ORG_A = Actor.create({ id: "0a0a0a0a-0000-4000-8000-00000000000a", role: "ORGANIZER" });
export const ORG_B = Actor.create({ id: "0b0b0b0b-0000-4000-8000-00000000000b", role: "ORGANIZER" });
export const PARTICIPANT = Actor.create({ id: "0c0c0c0c-0000-4000-8000-00000000000c", role: "PARTICIPANT" });

const DAY_MS = 86_400_000;

type EventEntityOverrides = { organizerId?: string; status?: EventStatusValue; startsInDays?: number; capacity?: number; priceCents?: number; name?: string };

/** In-memory entity for use case specs; restore() lets specs place events in any status or date. */
export async function addEvent(store: { events: EventRepository }, overrides: EventEntityOverrides = {}): Promise<Event> {
  const event = Event.restore({
    id: Event.create({ organizerId: ORG_A.id, name: "x x", startsAt: "2099-01-01T00:00:00Z", venue: "x x", capacity: 1, priceCents: 1 }, NOW).id,
    organizerId: overrides.organizerId ?? ORG_A.id,
    name: overrides.name ?? "Domingo de Choro",
    venue: "Bar do Nilo, São Paulo",
    startsAt: new Date(NOW.getTime() + (overrides.startsInDays ?? 20) * DAY_MS),
    capacity: overrides.capacity ?? 10,
    priceCents: overrides.priceCents ?? 3000,
    status: overrides.status ?? "PUBLISHED",
    publishedAt: null,
    cancelledAt: null,
    createdAt: NOW,
  });
  await store.events.save(event);
  return event;
}

export async function addTicket(store: { tickets: TicketRepository }, eventId: string, status: TicketStatus, code: string): Promise<Ticket> {
  const ticket = Ticket.restore({
    id: Ticket.create({ eventId, code, pricePaidCents: 3000, buyer: { participantId: PARTICIPANT.id, buyerEmail: null } }).id,
    eventId,
    code,
    status,
    pricePaidCents: 3000,
    buyer: { participantId: PARTICIPANT.id, buyerEmail: null },
    checkedIn: false,
  });
  await store.tickets.save(ticket);
  return ticket;
}

export function form(overrides: Partial<{ name: string; startsAt: string; venue: string; capacity: number; priceCents: number }> = {}) {
  return {
    name: "Forró no Balcão",
    startsAt: new Date(NOW.getTime() + 15 * DAY_MS).toISOString(),
    venue: "Bar do Nilo, São Paulo",
    capacity: 80,
    priceCents: 2500,
    ...overrides,
  };
}

export function daysFromNow(days: number): string {
  return new Date(NOW.getTime() + days * DAY_MS).toISOString();
}
