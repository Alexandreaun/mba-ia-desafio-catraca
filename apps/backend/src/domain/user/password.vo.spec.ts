import { describe, expect, it } from "vitest";
import { InvalidPasswordError } from "./errors";
import { Password } from "./password.vo";

describe("Password", () => {
  it("accepts the 8 and 72 character limits", () => {
    expect(Password.create("a".repeat(8)).value).toHaveLength(8);
    expect(Password.create("a".repeat(72)).value).toHaveLength(72);
  });

  it("rejects 7 and 73 characters", () => {
    expect(() => Password.create("1234567")).toThrow(InvalidPasswordError);
    expect(() => Password.create("a".repeat(73))).toThrow(InvalidPasswordError);
  });
});
