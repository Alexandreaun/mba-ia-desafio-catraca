import { EventInPastError, InvalidEventError } from "./errors";

export class StartsAt {
  private constructor(readonly value: Date) {}

  static create(raw: string): StartsAt {
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) throw new InvalidEventError("startsAt", raw, "an ISO 8601 date-time with offset");
    return new StartsAt(date);
  }

  /** Skips validation. Only for rehydration from a trusted source (DB). */
  static fromTrusted(value: Date): StartsAt {
    return new StartsAt(value);
  }

  assertFuture(now: Date): void {
    if (this.value.getTime() <= now.getTime()) throw new EventInPastError(this.value, now);
  }

  equals(other: StartsAt): boolean {
    return this.value.getTime() === other.value.getTime();
  }
}
