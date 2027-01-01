import { describe, expect, it } from "vitest";
import { InvalidEventError } from "./errors";
import { Venue } from "./venue.vo";

describe("Venue", () => {
  it("trims and accepts the 2 and 160 character limits", () => {
    expect(Venue.create(" Bar do Nilo ").value).toBe("Bar do Nilo");
    expect(Venue.create("a".repeat(160)).equals(Venue.fromTrusted("a".repeat(160)))).toBe(true);
  });

  it("rejects too short after trim and too long", () => {
    expect(() => Venue.create("a")).toThrow(InvalidEventError);
    expect(() => Venue.create("a".repeat(161))).toThrow(InvalidEventError);
  });
});
