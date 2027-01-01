import { describe, expect, it } from "vitest";
import { InvalidNameError } from "./errors";
import { Name } from "./name.vo";

describe("Name", () => {
  it("trims and accepts the 2 and 120 character limits", () => {
    expect(Name.create("  Ana  ").value).toBe("Ana");
    expect(Name.create("ab").value).toBe("ab");
    expect(Name.create("a".repeat(120)).value).toHaveLength(120);
  });

  it("rejects too short after trim and too long", () => {
    expect(() => Name.create(" a ")).toThrow(InvalidNameError);
    expect(() => Name.create("a".repeat(121))).toThrow(InvalidNameError);
  });
});
