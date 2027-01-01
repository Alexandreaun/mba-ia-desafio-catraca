import { Id } from "@/domain/_shared/id.vo";
import { EventNotFoundError } from "./errors";

export class EventId extends Id {
  private constructor(value: string) {
    super(value);
  }

  static generate(): EventId {
    return new EventId(Id.generateValue());
  }

  /** A malformed id can never match an event, so it answers exactly like a missing one. */
  static from(value: string): EventId {
    if (!Id.isUuid(value)) throw new EventNotFoundError(value);
    return new EventId(value);
  }
}
