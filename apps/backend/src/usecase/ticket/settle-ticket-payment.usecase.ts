import { TicketNotFoundError } from "@/domain/ticket/errors";
import type { TicketRepository } from "@/domain/ticket/ticket.repository";
import type { SettleTicketPaymentInput, SettleTicketPaymentOutput } from "./settle-ticket-payment.dto";

/** Called by purchase (F04) and partner API (F05) when the payment gateway answers. */
export class SettleTicketPaymentUseCase {
  constructor(private readonly tickets: TicketRepository) {}

  async execute(input: SettleTicketPaymentInput): Promise<SettleTicketPaymentOutput> {
    const target = input.approved ? "CONFIRMED" : "DECLINED";
    const applied = await this.tickets.settleIfPending(input.ticketId, target);
    if (applied) return { status: target, applied };
    const ticket = await this.tickets.findById(input.ticketId);
    if (!ticket) throw new TicketNotFoundError(input.ticketId);
    return { status: ticket.status, applied };
  }
}
