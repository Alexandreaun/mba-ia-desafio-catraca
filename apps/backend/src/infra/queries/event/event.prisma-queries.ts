import { Prisma, type PrismaClient } from "@prisma/client";
import { Id } from "@/domain/_shared/id.vo";
import type { EventQueries, OnSaleEvent, OrganizerEventDetail, OrganizerEventItem } from "@/domain/event/event.queries";
import { currentTransaction } from "@/infra/persistence/transaction-context";

type Client = PrismaClient | Prisma.TransactionClient;

type EventSeatsRow = Omit<OrganizerEventItem, "startsAt"> & {
  startsAt: Date;
  organizerId: string;
  confirmed: number;
  pending: number;
};

export class EventPrismaQueries implements EventQueries {
  constructor(private readonly prisma: PrismaClient) {}

  async listByOrganizer(organizerId: string): Promise<OrganizerEventItem[]> {
    const rows = await this.select(Prisma.sql`e.organizer_id = ${organizerId}::uuid`);
    return rows.map(toItem);
  }

  async detailById(id: string): Promise<OrganizerEventDetail | null> {
    if (!Id.isUuid(id)) return null;
    const [row] = await this.select(Prisma.sql`e.id = ${id}::uuid`);
    if (!row) return null;
    return { organizerId: row.organizerId, event: toItem(row), tickets: { confirmed: row.confirmed, pending: row.pending } };
  }

  async listOnSale(): Promise<OnSaleEvent[]> {
    const rows = await this.select(Prisma.sql`e.status = 'PUBLISHED'`);
    return rows.map(toOnSale);
  }

  async findOnSaleById(id: string): Promise<OnSaleEvent | null> {
    if (!Id.isUuid(id)) return null;
    const [row] = await this.select(Prisma.sql`e.status = 'PUBLISHED' AND e.id = ${id}::uuid`);
    return row ? toOnSale(row) : null;
  }

  // One availability formula for every consumer: capacity − (pending + confirmed), 0 once cancelled.
  private select(where: Prisma.Sql): Promise<EventSeatsRow[]> {
    const client = currentTransaction<Client>(this.prisma);
    return client.$queryRaw<EventSeatsRow[]>`
      SELECT e.id, e.organizer_id AS "organizerId", e.name, e.starts_at AS "startsAt", e.venue, e.capacity,
             e.price_cents AS "priceCents", e.status::text AS status,
             COUNT(t.id) FILTER (WHERE t.status IN ('PENDING', 'CONFIRMED'))::int AS "occupiedSeats",
             CASE WHEN e.status = 'CANCELLED' THEN 0
                  ELSE GREATEST(e.capacity - COUNT(t.id) FILTER (WHERE t.status IN ('PENDING', 'CONFIRMED')), 0)
             END::int AS "availableSeats",
             COUNT(t.id) FILTER (WHERE t.status = 'CONFIRMED')::int AS confirmed,
             COUNT(t.id) FILTER (WHERE t.status = 'PENDING')::int AS pending
      FROM events e
      LEFT JOIN tickets t ON t.event_id = e.id
      WHERE ${where}
      GROUP BY e.id
      ORDER BY e.starts_at ASC, e.id ASC`;
  }
}

function toItem(row: EventSeatsRow): OrganizerEventItem {
  return {
    id: row.id,
    name: row.name,
    startsAt: row.startsAt.toISOString(),
    venue: row.venue,
    capacity: row.capacity,
    priceCents: row.priceCents,
    status: row.status,
    occupiedSeats: row.occupiedSeats,
    availableSeats: row.availableSeats,
  };
}

function toOnSale(row: EventSeatsRow): OnSaleEvent {
  return {
    id: row.id,
    name: row.name,
    startsAt: row.startsAt.toISOString(),
    venue: row.venue,
    priceCents: row.priceCents,
    capacity: row.capacity,
    availableSeats: row.availableSeats,
  };
}
