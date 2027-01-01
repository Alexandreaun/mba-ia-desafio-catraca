import { describe, expect, it } from "vitest";
import { JoseSessionTokenGateway } from "./jose-session-token.gateway";

const SECRET = "a".repeat(32);
const claims = { id: "user-1", role: "ORGANIZER" as const, name: "Ana Organizadora" };

describe("JoseSessionTokenGateway", () => {
  it("issues and verifies a token", async () => {
    const gateway = new JoseSessionTokenGateway(SECRET);

    const token = await gateway.issue(claims);

    await expect(gateway.verify(token)).resolves.toEqual(claims);
  });

  it("rejects a token signed with another secret", async () => {
    const token = await new JoseSessionTokenGateway("b".repeat(32)).issue(claims);

    await expect(new JoseSessionTokenGateway(SECRET).verify(token)).resolves.toBeNull();
  });

  it("rejects an expired token", async () => {
    const gateway = new JoseSessionTokenGateway(SECRET, "-1s");

    const token = await gateway.issue(claims);

    await expect(gateway.verify(token)).resolves.toBeNull();
  });

  it("rejects garbage", async () => {
    await expect(new JoseSessionTokenGateway(SECRET).verify("not-a-jwt")).resolves.toBeNull();
  });
});
