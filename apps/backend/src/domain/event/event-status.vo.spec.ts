import { describe, expect, it } from "vitest";
import { InvalidEventError } from "./errors";
import { EventStatus } from "./event-status.vo";

describe("EventStatus", () => {
  it("creates the three known statuses", () => {
    expect(EventStatus.create("DRAFT").isDraft).toBe(true);
    expect(EventStatus.create("PUBLISHED").equals(EventStatus.published())).toBe(true);
    expect(EventStatus.cancelled().isCancelled).toBe(true);
  });

  it("rejects an unknown status with the received value", () => {
    expect(() => EventStatus.create("ARCHIVED")).toThrow(InvalidEventError);
    expect(() => EventStatus.create("ARCHIVED")).toThrow(/ARCHIVED/);
  });
});
