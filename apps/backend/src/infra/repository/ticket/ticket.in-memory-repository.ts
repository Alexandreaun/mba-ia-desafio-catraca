import type { Ticket, TicketStatus } from "@/domain/ticket/ticket.entity";
import type { CancelledTicketCounts, TicketRepository } from "@/domain/ticket/ticket.repository";

export class TicketInMemoryRepository implements TicketRepository {
  private readonly tickets = new Map<string, Ticket>();

  findById(id: string): Promise<Ticket | null> {
    return Promise.resolve(this.tickets.get(id) ?? null);
  }

  save(ticket: Ticket): Promise<void> {
    this.tickets.set(ticket.id, ticket);
    return Promise.resolve();
  }

  delete(id: string): Promise<void> {
    this.tickets.delete(id);
    return Promise.resolve();
  }

  countOccupiedByEvent(eventId: string): Promise<number> {
    return Promise.resolve(this.byEvent(eventId).filter((ticket) => ticket.isOccupying).length);
  }

  cancelAllForEvent(eventId: string): Promise<CancelledTicketCounts> {
    const statuses = this.byEvent(eventId).map((ticket) => ticket.cancelWithEvent());
    return Promise.resolve({
      cancelled: statuses.filter((status) => status === "CANCELLED").length,
      refunded: statuses.filter((status) => status === "REFUNDED").length,
    });
  }

  settleIfPending(ticketId: string, status: Extract<TicketStatus, "CONFIRMED" | "DECLINED">): Promise<boolean> {
    const ticket = this.tickets.get(ticketId);
    return Promise.resolve(ticket ? ticket.settle(status === "CONFIRMED") : false);
  }

  byEvent(eventId: string): Ticket[] {
    return [...this.tickets.values()].filter((ticket) => ticket.eventId === eventId);
  }
}
