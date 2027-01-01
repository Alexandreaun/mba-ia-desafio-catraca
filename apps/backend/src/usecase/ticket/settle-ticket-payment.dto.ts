import type { TicketStatus } from "@/domain/ticket/ticket.entity";

export type SettleTicketPaymentInput = { ticketId: string; approved: boolean };

/** `applied: false` means the ticket was no longer pending (e.g. the event was cancelled first). */
export type SettleTicketPaymentOutput = { status: TicketStatus; applied: boolean };
