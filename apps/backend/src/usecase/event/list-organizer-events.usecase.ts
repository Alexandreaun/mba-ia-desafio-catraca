import { assertOrganizer } from "@/domain/access/actor.vo";
import type { EventQueries } from "@/domain/event/event.queries";
import { slicePage } from "./event.dto";
import type { ListOrganizerEventsInput, ListOrganizerEventsOutput } from "./list-organizer-events.dto";

export class ListOrganizerEventsUseCase {
  constructor(private readonly queries: EventQueries) {}

  async execute(input: ListOrganizerEventsInput): Promise<ListOrganizerEventsOutput> {
    assertOrganizer(input.actor);
    const events = await this.queries.listByOrganizer(input.actor.id);
    return { events: slicePage(events, input.page) };
  }
}
