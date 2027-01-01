import type { EventQueries } from "@/domain/event/event.queries";
import { slicePage } from "./event.dto";
import type { ListOnSaleEventsInput, ListOnSaleEventsOutput } from "./list-on-sale-events.dto";

/** Catalog for the storefront (F02) and partner API (F05): published events only. */
export class ListOnSaleEventsUseCase {
  constructor(private readonly queries: EventQueries) {}

  async execute(input: ListOnSaleEventsInput = {}): Promise<ListOnSaleEventsOutput> {
    return slicePage(await this.queries.listOnSale(), input.page);
  }
}
