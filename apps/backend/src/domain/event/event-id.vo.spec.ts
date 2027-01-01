import { describe, expect, it } from "vitest";
import { EventNotFoundError } from "./errors";
import { EventId } from "./event-id.vo";

describe("EventId", () => {
  it("accepts UUIDs and generates new ones", () => {
    expect(EventId.from("00000000-0000-0000-0000-000000000000").value).toBe("00000000-0000-0000-0000-000000000000");
    expect(EventId.from(EventId.generate().value)).toBeInstanceOf(EventId);
  });

  it("treats a malformed id as a missing event", () => {
    expect(() => EventId.from("abc")).toThrow(EventNotFoundError);
  });
});
