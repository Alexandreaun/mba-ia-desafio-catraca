import { InvalidEventError } from "./errors";

const MIN = 2;
const MAX = 120;

export class EventName {
  private constructor(readonly value: string) {}

  static create(raw: string): EventName {
    const trimmed = raw.trim();
    if (trimmed.length < MIN || trimmed.length > MAX) throw new InvalidEventError("name", raw, `${MIN} to ${MAX} characters after trim`);
    return new EventName(trimmed);
  }

  /** Skips validation. Only for rehydration from a trusted source (DB). */
  static fromTrusted(value: string): EventName {
    return new EventName(value);
  }

  equals(other: EventName): boolean {
    return this.value === other.value;
  }
}
