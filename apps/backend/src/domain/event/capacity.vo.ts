import { CapacityBelowOccupiedError, InvalidEventError } from "./errors";

const MIN = 1;
const MAX = 100_000;

export class Capacity {
  private constructor(readonly value: number) {}

  static create(raw: number): Capacity {
    if (!Number.isInteger(raw) || raw < MIN || raw > MAX) throw new InvalidEventError("capacity", raw, `an integer from ${MIN} to ${MAX}`);
    return new Capacity(raw);
  }

  /** Skips validation. Only for rehydration from a trusted source (DB). */
  static fromTrusted(value: number): Capacity {
    return new Capacity(value);
  }

  assertCovers(occupiedSeats: number): void {
    if (this.value < occupiedSeats) throw new CapacityBelowOccupiedError(this.value, occupiedSeats);
  }

  equals(other: Capacity): boolean {
    return this.value === other.value;
  }
}
