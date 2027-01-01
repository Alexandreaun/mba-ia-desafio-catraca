import type { Event } from "@/domain/event/event.entity";
import type { EventRepository } from "@/domain/event/event.repository";

export class EventInMemoryRepository implements EventRepository {
  private readonly events = new Map<string, Event>();

  findById(id: string): Promise<Event | null> {
    return Promise.resolve(this.events.get(id) ?? null);
  }

  // Single-threaded: there is nothing to lock.
  findByIdForUpdate(id: string): Promise<Event | null> {
    return this.findById(id);
  }

  save(event: Event): Promise<void> {
    this.events.set(event.id, event);
    return Promise.resolve();
  }

  delete(id: string): Promise<void> {
    this.events.delete(id);
    return Promise.resolve();
  }

  all(): Event[] {
    return [...this.events.values()];
  }
}
