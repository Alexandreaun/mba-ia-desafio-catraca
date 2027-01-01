import { assertOrganizer } from "@/domain/access/actor.vo";
import type { ClockGateway } from "@/domain/event/clock.gateway";
import { Event } from "@/domain/event/event.entity";
import type { EventRepository } from "@/domain/event/event.repository";
import { toDetails, toEventOutput } from "./event.dto";
import type { CreateEventInput, CreateEventOutput } from "./create-event.dto";

export class CreateEventUseCase {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: ClockGateway,
  ) {}

  async execute(input: CreateEventInput): Promise<CreateEventOutput> {
    assertOrganizer(input.actor);
    const event = Event.create({ ...toDetails(input), organizerId: input.actor.id }, this.clock.now());
    await this.events.save(event);
    return { event: toEventOutput(event, 0) };
  }
}
