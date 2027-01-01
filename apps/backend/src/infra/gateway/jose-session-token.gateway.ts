import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { ACTOR_ROLES, type ActorRole } from "@/domain/access/actor.vo";
import type { SessionClaims, SessionTokenGateway } from "@/domain/user/session-token.gateway";

const ALGORITHM = "HS256";
const DEFAULT_TTL = "7d";

export class JoseSessionTokenGateway implements SessionTokenGateway {
  private readonly key: Uint8Array;

  constructor(
    secret: string,
    private readonly ttl: string = DEFAULT_TTL,
  ) {
    this.key = Buffer.from(secret, "utf8");
  }

  issue(claims: SessionClaims): Promise<string> {
    return new SignJWT({ role: claims.role, name: claims.name })
      .setProtectedHeader({ alg: ALGORITHM })
      .setSubject(claims.id)
      .setIssuedAt()
      .setExpirationTime(this.ttl)
      .sign(this.key);
  }

  async verify(token: string): Promise<SessionClaims | null> {
    const payload = await this.safeVerify(token);
    return payload ? toClaims(payload) : null;
  }

  private async safeVerify(token: string): Promise<JWTPayload | null> {
    try {
      const { payload } = await jwtVerify(token, this.key, { algorithms: [ALGORITHM] });
      return payload;
    } catch (_error) {
      return null;
    }
  }
}

function toClaims(payload: JWTPayload): SessionClaims | null {
  const { sub, role, name } = payload;
  if (typeof sub !== "string" || typeof name !== "string" || !isRole(role)) return null;
  return { id: sub, role, name };
}

function isRole(value: unknown): value is ActorRole {
  return ACTOR_ROLES.some((role) => role === value);
}
