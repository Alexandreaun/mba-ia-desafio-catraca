import type { ActorRole } from "@/domain/access/actor.vo";

export type SessionClaims = {
  id: string;
  role: ActorRole;
  name: string;
};

export interface SessionTokenGateway {
  issue(claims: SessionClaims): Promise<string>;
  /** Returns null for any token that is malformed, tampered with or expired. */
  verify(token: string): Promise<SessionClaims | null>;
}
