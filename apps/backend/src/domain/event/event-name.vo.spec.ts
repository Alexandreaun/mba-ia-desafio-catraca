import { describe, expect, it } from "vitest";
import { InvalidEventError } from "./errors";
import { EventName } from "./event-name.vo";

describe("EventName", () => {
  it("trims and accepts the 2 and 120 character limits", () => {
    expect(EventName.create("  Samba de Roda ").value).toBe("Samba de Roda");
    expect(EventName.create("a".repeat(120)).equals(EventName.fromTrusted("a".repeat(120)))).toBe(true);
  });

  it("rejects too short after trim and too long", () => {
    expect(() => EventName.create(" a ")).toThrow(InvalidEventError);
    expect(() => EventName.create("a".repeat(121))).toThrow(InvalidEventError);
  });
});
