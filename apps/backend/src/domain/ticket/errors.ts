import { NotFoundError } from "@/domain/_shared/errors";

export class TicketNotFoundError extends NotFoundError {
  readonly code = "ticket_not_found";
  readonly status = 404;

  constructor(ticketId: string) {
    super(`Ticket not found: "${ticketId}". Expected the UUID of an existing ticket`);
  }
}
