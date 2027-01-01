import type { SessionClaims, SessionTokenGateway } from "@/domain/user/session-token.gateway";

export class FakeSessionTokens implements SessionTokenGateway {
  private readonly issued = new Map<string, SessionClaims>();

  issue(claims: SessionClaims): Promise<string> {
    const token = `token:${claims.id}`;
    this.issued.set(token, claims);
    return Promise.resolve(token);
  }

  verify(token: string): Promise<SessionClaims | null> {
    return Promise.resolve(this.issued.get(token) ?? null);
  }
}
