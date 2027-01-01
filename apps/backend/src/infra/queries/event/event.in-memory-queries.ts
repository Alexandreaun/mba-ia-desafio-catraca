import type { Event } from "@/domain/event/event.entity";
import type { EventQueries, OnSaleEvent, OrganizerEventDetail, OrganizerEventItem } from "@/domain/event/event.queries";
import type { EventInMemoryRepository } from "@/infra/repository/event/event.in-memory-repository";
import type { TicketInMemoryRepository } from "@/infra/repository/ticket/ticket.in-memory-repository";

/** Reads the in-memory repositories so both sides share one store, like the real database. */
export class EventInMemoryQueries implements EventQueries {
  constructor(
    private readonly events: EventInMemoryRepository,
    private readonly tickets: TicketInMemoryRepository,
  ) {}

  listByOrganizer(organizerId: string): Promise<OrganizerEventItem[]> {
    return Promise.resolve(this.sorted().filter((event) => event.isOwnedBy(organizerId)).map((event) => this.toItem(event)));
  }

  detailById(id: string): Promise<OrganizerEventDetail | null> {
    const event = this.sorted().find((candidate) => candidate.id === id);
    if (!event) return Promise.resolve(null);
    const tickets = this.tickets.byEvent(id);
    return Promise.resolve({
      organizerId: event.organizerId,
      event: this.toItem(event),
      tickets: {
        confirmed: tickets.filter((ticket) => ticket.status === "CONFIRMED").length,
        pending: tickets.filter((ticket) => ticket.status === "PENDING").length,
      },
    });
  }

  listOnSale(): Promise<OnSaleEvent[]> {
    return Promise.resolve(this.onSale());
  }

  findOnSaleById(id: string): Promise<OnSaleEvent | null> {
    return Promise.resolve(this.onSale().find((event) => event.id === id) ?? null);
  }

  private onSale(): OnSaleEvent[] {
    return this.sorted()
      .filter((event) => event.status === "PUBLISHED")
      .map((event) => {
        const { id, name, startsAt, venue, priceCents, capacity, availableSeats } = this.toItem(event);
        return { id, name, startsAt, venue, priceCents, capacity, availableSeats };
      });
  }

  private toItem(event: Event): OrganizerEventItem {
    const occupiedSeats = this.tickets.byEvent(event.id).filter((ticket) => ticket.isOccupying).length;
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

  private sorted(): Event[] {
    return this.events.all().sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  }
}
