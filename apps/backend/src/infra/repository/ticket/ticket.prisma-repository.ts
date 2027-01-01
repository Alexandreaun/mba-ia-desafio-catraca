import type { Prisma, PrismaClient } from "@prisma/client";
import { Id } from "@/domain/_shared/id.vo";
import type { Ticket, TicketStatus } from "@/domain/ticket/ticket.entity";
import type { CancelledTicketCounts, TicketRepository } from "@/domain/ticket/ticket.repository";
import { currentTransaction } from "@/infra/persistence/transaction-context";
import { TicketMapper } from "./ticket.mapper";

type Client = PrismaClient | Prisma.TransactionClient;
type CascadeRow = { status: "CANCELLED" | "REFUNDED" };

export class TicketPrismaRepository implements TicketRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Ticket | null> {
    if (!Id.isUuid(id)) return null;
    const row = await this.client().ticket.findUnique({ where: { id } });
    return row ? TicketMapper.toDomain(row) : null;
  }

  async save(ticket: Ticket): Promise<void> {
    const data = TicketMapper.toPersistence(ticket);
    await this.client().ticket.upsert({ where: { id: data.id }, create: data, update: data });
  }

  async delete(id: string): Promise<void> {
    await this.client().ticket.deleteMany({ where: { id } });
  }

  countOccupiedByEvent(eventId: string): Promise<number> {
    return this.client().ticket.count({ where: { eventId, status: { in: ["PENDING", "CONFIRMED"] } } });
  }

  async cancelAllForEvent(eventId: string): Promise<CancelledTicketCounts> {
    const rows = await this.client().$queryRaw<CascadeRow[]>`
      UPDATE tickets
      SET status = (CASE status WHEN 'CONFIRMED' THEN 'REFUNDED' ELSE 'CANCELLED' END)::"TicketStatus",
          updated_at = NOW()
      WHERE event_id = ${eventId}::uuid AND status IN ('PENDING', 'CONFIRMED')
      RETURNING status::text AS status`;
    return {
      cancelled: rows.filter((row) => row.status === "CANCELLED").length,
      refunded: rows.filter((row) => row.status === "REFUNDED").length,
    };
  }

  // Conditional on PENDING so a cascade that already ran wins over a late gateway answer.
  async settleIfPending(ticketId: string, status: Extract<TicketStatus, "CONFIRMED" | "DECLINED">): Promise<boolean> {
    if (!Id.isUuid(ticketId)) return false;
    const result = await this.client().ticket.updateMany({ where: { id: ticketId, status: "PENDING" }, data: { status } });
    return result.count > 0;
  }

  private client(): Client {
    return currentTransaction<Client>(this.prisma);
  }
}
