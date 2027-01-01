import { describe, expect, it } from "vitest";
import { UnauthenticatedError } from "@/domain/_shared/errors";
import { FakeSessionTokens } from "../../../../tests/_shared/fakes/fake-session-tokens";
import type { HttpRequest } from "@/infra/http/types";
import { SessionAuthenticator } from "./auth";

function request(authorization?: string): HttpRequest {
  return { method: "GET", path: "/", params: {}, query: {}, body: null, headers: authorization ? { authorization } : {} };
}

describe("SessionAuthenticator", () => {
  it("leaves the user undefined without header", async () => {
    const authenticator = new SessionAuthenticator(new FakeSessionTokens());

    await expect(authenticator.authenticate(request())).resolves.toBeUndefined();
  });

  it("identifies the caller from a valid token", async () => {
    const tokens = new FakeSessionTokens();
    const token = await tokens.issue({ id: "o1", role: "ORGANIZER", name: "Ana" });

    const actor = await new SessionAuthenticator(tokens).authenticate(request(`Bearer ${token}`));

    expect(actor).toMatchObject({ id: "o1", role: "ORGANIZER" });
  });

  it("auth middleware rejects tampered token", async () => {
    const authenticator = new SessionAuthenticator(new FakeSessionTokens());

    await expect(authenticator.authenticate(request("Bearer tampered"))).rejects.toBeInstanceOf(UnauthenticatedError);
  });
});
