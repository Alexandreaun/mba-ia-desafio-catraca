import { describe, expect, it } from "vitest";
import { Capacity } from "./capacity.vo";
import { CapacityBelowOccupiedError, InvalidEventError } from "./errors";

describe("Capacity", () => {
  it("accepts integers from 1 to 100000", () => {
    expect(Capacity.create(1).value).toBe(1);
    expect(Capacity.create(100_000).value).toBe(100_000);
  });

  it("rejects zero, fractions and values above the limit with the received value", () => {
    expect(() => Capacity.create(0)).toThrow(InvalidEventError);
    expect(() => Capacity.create(2.5)).toThrow(/2\.5/);
    expect(() => Capacity.create(100_001)).toThrow(InvalidEventError);
  });

  it("covers occupied seats only when not below them", () => {
    expect(() => Capacity.create(3).assertCovers(3)).not.toThrow();
    expect(() => Capacity.create(2).assertCovers(3)).toThrow(CapacityBelowOccupiedError);
    expect(Capacity.create(3).equals(Capacity.fromTrusted(3))).toBe(true);
  });
});
