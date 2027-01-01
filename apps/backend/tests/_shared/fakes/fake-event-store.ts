import { EventInMemoryQueries } from "@/infra/queries/event/event.in-memory-queries";
import { EventInMemoryRepository } from "@/infra/repository/event/event.in-memory-repository";
import { TicketInMemoryRepository } from "@/infra/repository/ticket/ticket.in-memory-repository";

/**
 * Use case specs cannot import infra/ directly; this named fake reuses the
 * LSP-checked in-memory adapters so the seat formula is not duplicated in tests.
 */
export class FakeEventStore {
  readonly events = new EventInMemoryRepository();
  readonly tickets = new TicketInMemoryRepository();
  readonly queries = new EventInMemoryQueries(this.events, this.tickets);
}
