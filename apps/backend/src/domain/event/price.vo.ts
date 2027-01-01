import { InvalidEventError } from "./errors";

const MIN_CENTS = 1;
const MAX_CENTS = 10_000_000;

/** Integer cents avoid floating point rounding on revenue sums. */
export class Price {
  private constructor(readonly cents: number) {}

  static create(rawCents: number): Price {
    if (!Number.isInteger(rawCents) || rawCents < MIN_CENTS || rawCents > MAX_CENTS) {
      throw new InvalidEventError("priceCents", rawCents, `an integer from ${MIN_CENTS} to ${MAX_CENTS} cents`);
    }
    return new Price(rawCents);
  }

  /** Skips validation. Only for rehydration from a trusted source (DB). */
  static fromTrusted(cents: number): Price {
    return new Price(cents);
  }

  equals(other: Price): boolean {
    return this.cents === other.cents;
  }
}
