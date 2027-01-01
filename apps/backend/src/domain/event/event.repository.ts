import type { Event } from "./event.entity";

export interface EventRepository {
  findById(id: string): Promise<Event | null>;
  /**
   * Locks the event row until the surrounding UnitOfWork commits, so every
   * decision based on occupied seats (edit, publish, cancel, purchase) serializes per event.
   */
  findByIdForUpdate(id: string): Promise<Event | null>;
  save(event: Event): Promise<void>;
  delete(id: string): Promise<void>;
}
