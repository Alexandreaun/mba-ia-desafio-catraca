import type { Ticket, TicketStatus } from "./ticket.entity";

export type CancelledTicketCounts = { cancelled: number; refunded: number };

export interface TicketRepository {
  findById(id: string): Promise<Ticket | null>;
  save(ticket: Ticket): Promise<void>;
  delete(id: string): Promise<void>;
  /** Pending plus confirmed: the seats that count against capacity. */
  countOccupiedByEvent(eventId: string): Promise<number>;
  /** Cancellation cascade in one statement: confirmed → refunded, pending → cancelled. */
  cancelAllForEvent(eventId: string): Promise<CancelledTicketCounts>;
  /** Conditional update: returns false when the ticket was no longer pending. */
  settleIfPending(ticketId: string, status: Extract<TicketStatus, "CONFIRMED" | "DECLINED">): Promise<boolean>;
}
