import type { Ticket as TicketRow } from "@prisma/client";
import { Ticket, type TicketBuyer } from "@/domain/ticket/ticket.entity";

type TicketWrite = Omit<TicketRow, "createdAt" | "updatedAt">;

export class TicketMapper {
  static toDomain(row: TicketRow): Ticket {
    return Ticket.restore({
      id: row.id,
      eventId: row.eventId,
      code: row.code,
      status: row.status,
      pricePaidCents: row.pricePaidCents,
      buyer: toBuyer(row),
      checkedIn: row.checkedIn,
    });
  }

  static toPersistence(ticket: Ticket): TicketWrite {
    return {
      id: ticket.id,
      eventId: ticket.eventId,
      code: ticket.code,
      status: ticket.status,
      pricePaidCents: ticket.pricePaidCents,
      participantId: ticket.buyer.participantId,
      buyerEmail: ticket.buyer.buyerEmail,
      checkedIn: ticket.checkedIn,
    };
  }
}

function toBuyer(row: TicketRow): TicketBuyer {
  if (row.participantId) return { participantId: row.participantId, buyerEmail: null };
  return { participantId: null, buyerEmail: row.buyerEmail ?? "" };
}
