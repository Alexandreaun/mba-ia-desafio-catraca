import { describe, expect, it } from "vitest";
import { EventInPastError, InvalidEventError } from "./errors";
import { StartsAt } from "./starts-at.vo";

const NOW = new Date("2027-01-01T12:00:00.000Z");

describe("StartsAt", () => {
  it("parses ISO dates with offset into the same instant", () => {
    expect(StartsAt.create("2027-02-06T16:00:00-03:00").value.toISOString()).toBe("2027-02-06T19:00:00.000Z");
  });

  it("rejects unparseable values with the received value", () => {
    expect(() => StartsAt.create("amanhã")).toThrow(InvalidEventError);
    expect(() => StartsAt.create("amanhã")).toThrow(/amanhã/);
  });

  it("accepts only instants after now", () => {
    expect(() => StartsAt.create("2027-01-01T12:00:01Z").assertFuture(NOW)).not.toThrow();
    expect(() => StartsAt.create("2027-01-01T12:00:00Z").assertFuture(NOW)).toThrow(EventInPastError);
    expect(StartsAt.fromTrusted(NOW).equals(StartsAt.create(NOW.toISOString()))).toBe(true);
  });
});
