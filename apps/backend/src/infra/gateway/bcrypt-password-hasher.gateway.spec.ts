import { describe, expect, it } from "vitest";
import { BcryptPasswordHasherGateway } from "./bcrypt-password-hasher.gateway";

describe("BcryptPasswordHasherGateway", () => {
  it("hashes and compares", async () => {
    const hasher = new BcryptPasswordHasherGateway();

    const hash = await hasher.hash("senha1234");

    expect(hash).not.toBe("senha1234");
    await expect(hasher.compare("senha1234", hash)).resolves.toBe(true);
    await expect(hasher.compare("outra-senha", hash)).resolves.toBe(false);
  });
});
