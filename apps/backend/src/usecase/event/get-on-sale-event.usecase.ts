import { Id } from "@/domain/_shared/id.vo";
import type { EventQueries } from "@/domain/event/event.queries";
import type { GetOnSaleEventInput, GetOnSaleEventOutput } from "./get-on-sale-event.dto";

/** Null for missing, draft, cancelled or malformed ids: callers decide how to answer. */
export class GetOnSaleEventUseCase {
  constructor(private readonly queries: EventQueries) {}

  async execute(input: GetOnSaleEventInput): Promise<GetOnSaleEventOutput> {
    if (!Id.isUuid(input.eventId)) return null;
    return this.queries.findOnSaleById(input.eventId);
  }
}
