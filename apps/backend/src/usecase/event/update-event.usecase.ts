import type { UnitOfWork } from "@/domain/_shared/unit-of-work";
import { assertOrganizer } from "@/domain/access/actor.vo";
import type { ClockGateway } from "@/domain/event/clock.gateway";
import type { EventRepository } from "@/domain/event/event.repository";
import type { TicketRepository } from "@/domain/ticket/ticket.repository";
import { lockOwnedEvent, toDetails, toEventOutput } from "./event.dto";
import type { UpdateEventInput, UpdateEventOutput } from "./update-event.dto";

export class UpdateEventUseCase {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly events: EventRepository,
    private readonly tickets: TicketRepository,
    private readonly clock: ClockGateway,
  ) {}

  async execute(input: UpdateEventInput): Promise<UpdateEventOutput> {
    assertOrganizer(input.actor);
    const actorId = input.actor.id;
    // Occupied seats are read under the event lock so a concurrent purchase cannot slip below the new capacity.
    return this.uow.run(async () => {
      const event = await lockOwnedEvent(this.events, input.eventId, actorId);
      const occupiedSeats = await this.tickets.countOccupiedByEvent(event.id);
      event.edit(toDetails(input), occupiedSeats, this.clock.now());
      await this.events.save(event);
      return { event: toEventOutput(event, occupiedSeats) };
    });
  }
}
