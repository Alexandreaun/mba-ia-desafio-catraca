import type { UnitOfWork } from "@/domain/_shared/unit-of-work";
import { assertOrganizer } from "@/domain/access/actor.vo";
import type { ClockGateway } from "@/domain/event/clock.gateway";
import type { EventRepository } from "@/domain/event/event.repository";
import type { TicketRepository } from "@/domain/ticket/ticket.repository";
import { lockOwnedEvent, toEventOutput } from "./event.dto";
import type { CancelEventInput, CancelEventOutput } from "./cancel-event.dto";

export class CancelEventUseCase {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly events: EventRepository,
    private readonly tickets: TicketRepository,
    private readonly clock: ClockGateway,
  ) {}

  /** The ticket cascade runs in the same transaction, so the response already reflects it. */
  async execute(input: CancelEventInput): Promise<CancelEventOutput> {
    assertOrganizer(input.actor);
    const actorId = input.actor.id;
    return this.uow.run(async () => {
      const event = await lockOwnedEvent(this.events, input.eventId, actorId);
      event.cancel(this.clock.now());
      await this.events.save(event);
      const counts = await this.tickets.cancelAllForEvent(event.id);
      return { event: toEventOutput(event, 0), cancelledTickets: counts.cancelled, refundedTickets: counts.refunded };
    });
  }
}
