import { assertOrganizer, assertOwnedBy } from "@/domain/access/actor.vo";
import { EventNotFoundError } from "@/domain/event/errors";
import { EventId } from "@/domain/event/event-id.vo";
import type { EventQueries } from "@/domain/event/event.queries";
import type { GetOrganizerEventInput, GetOrganizerEventOutput } from "./get-organizer-event.dto";

export class GetOrganizerEventUseCase {
  constructor(private readonly queries: EventQueries) {}

  async execute(input: GetOrganizerEventInput): Promise<GetOrganizerEventOutput> {
    assertOrganizer(input.actor);
    const detail = await this.queries.detailById(EventId.from(input.eventId).value);
    if (!detail) throw new EventNotFoundError(input.eventId);
    assertOwnedBy(detail.organizerId, input.actor.id, new EventNotFoundError(input.eventId));
    return { event: detail.event, tickets: detail.tickets };
  }
}
