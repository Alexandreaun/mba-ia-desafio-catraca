import { describe, expect, it } from "vitest";
import { Email } from "./email.vo";
import { InvalidEmailError } from "./errors";

describe("Email", () => {
  it("normalizes to lowercase and trims", () => {
    expect(Email.create("  Nova.Conta@Example.COM ").value).toBe("nova.conta@example.com");
  });

  it.each(["nao-e-email", "", "a@", `${"a".repeat(250)}@x.com`])("rejects %s", (raw) => {
    expect(() => Email.create(raw)).toThrow(InvalidEmailError);
  });
});
