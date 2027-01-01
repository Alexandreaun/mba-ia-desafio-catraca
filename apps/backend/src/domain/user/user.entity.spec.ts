import { describe, expect, it } from "vitest";
import { User } from "./user.entity";

describe("User", () => {
  it("creates a participant with normalized email", () => {
    const user = User.create({ name: " Nova Conta ", email: "Nova@Example.com", passwordHash: "hash" });

    expect(user.role).toBe("PARTICIPANT");
    expect(user.name).toBe("Nova Conta");
    expect(user.email).toBe("nova@example.com");
  });

  it("refuses direct serialization", () => {
    const user = User.create({ name: "Nova", email: "n@example.com", passwordHash: "hash" });

    expect(() => JSON.stringify(user)).toThrow();
  });
});
