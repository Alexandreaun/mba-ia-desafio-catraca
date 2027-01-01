import { InvalidNameError } from "./errors";

const MIN = 2;
const MAX = 120;

export class Name {
  private constructor(readonly value: string) {}

  static create(raw: string): Name {
    const trimmed = raw.trim();
    if (trimmed.length < MIN || trimmed.length > MAX) throw new InvalidNameError(raw);
    return new Name(trimmed);
  }

  /** Skips validation. Only for rehydration from a trusted source (DB). */
  static fromTrusted(value: string): Name {
    return new Name(value);
  }

  equals(other: Name): boolean {
    return this.value === other.value;
  }
}
