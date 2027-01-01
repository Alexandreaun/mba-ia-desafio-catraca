import type { UnitOfWork } from "@/domain/_shared/unit-of-work";
import { assertOrganizer } from "@/domain/access/actor.vo";
import type { ClockGateway } from "@/domain/event/clock.gateway";
import type { EventRepository } from "@/domain/event/event.repository";
import type { TicketRepository } from "@/domain/ticket/ticket.repository";
import { lockOwnedEvent, toEventOutput } from "./event.dto";
import type { PublishEventInput, PublishEventOutput } from "./publish-event.dto";

export class PublishEventUseCase {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly events: EventRepository,
    private readonly tickets: TicketRepository,
    private readonly clock: ClockGateway,
  ) {}

  async execute(input: PublishEventInput): Promise<PublishEventOutput> {
    assertOrganizer(input.actor);
    const actorId = input.actor.id;
    return this.uow.run(async () => {
      const event = await lockOwnedEvent(this.events, input.eventId, actorId);
      event.publish(this.clock.now());
      await this.events.save(event);
      return { event: toEventOutput(event, await this.tickets.countOccupiedByEvent(event.id)) };
    });
  }
}
