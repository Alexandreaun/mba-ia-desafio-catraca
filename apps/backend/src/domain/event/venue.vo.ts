import { InvalidEventError } from "./errors";

const MIN = 2;
const MAX = 160;

export class Venue {
  private constructor(readonly value: string) {}

  static create(raw: string): Venue {
    const trimmed = raw.trim();
    if (trimmed.length < MIN || trimmed.length > MAX) throw new InvalidEventError("venue", raw, `${MIN} to ${MAX} characters after trim`);
    return new Venue(trimmed);
  }

  /** Skips validation. Only for rehydration from a trusted source (DB). */
  static fromTrusted(value: string): Venue {
    return new Venue(value);
  }

  equals(other: Venue): boolean {
    return this.value === other.value;
  }
}
