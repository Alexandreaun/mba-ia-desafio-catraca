import type { Event as EventRow } from "@prisma/client";
import { Event } from "@/domain/event/event.entity";

type EventWrite = Omit<EventRow, "updatedAt">;

export class EventMapper {
  static toDomain(row: EventRow): Event {
    return Event.restore({
      id: row.id,
      organizerId: row.organizerId,
      name: row.name,
      venue: row.venue,
      startsAt: row.startsAt,
      capacity: row.capacity,
      priceCents: row.priceCents,
      status: row.status,
      publishedAt: row.publishedAt,
      cancelledAt: row.cancelledAt,
      createdAt: row.createdAt,
    });
  }

  static toPersistence(event: Event): EventWrite {
    return {
      id: event.id,
      organizerId: event.organizerId,
      name: event.name,
      venue: event.venue,
      startsAt: event.startsAt,
      capacity: event.capacity,
      priceCents: event.priceCents,
      status: event.status,
      publishedAt: event.publishedAt,
      cancelledAt: event.cancelledAt,
      createdAt: event.createdAt,
    };
  }
}
