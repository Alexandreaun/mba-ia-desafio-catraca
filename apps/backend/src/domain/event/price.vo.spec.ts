import { describe, expect, it } from "vitest";
import { InvalidEventError } from "./errors";
import { Price } from "./price.vo";

describe("Price", () => {
  it("accepts integer cents from 1 to 10000000", () => {
    expect(Price.create(1).cents).toBe(1);
    expect(Price.create(10_000_000).equals(Price.fromTrusted(10_000_000))).toBe(true);
  });

  it("rejects zero, negatives, fractions and values above the limit", () => {
    for (const cents of [0, -1, 30.5, 10_000_001]) expect(() => Price.create(cents)).toThrow(InvalidEventError);
    expect(() => Price.create(0)).toThrow(/priceCents: 0/);
  });
});
