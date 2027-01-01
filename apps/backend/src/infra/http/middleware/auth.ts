import { UnauthenticatedError } from "@/domain/_shared/errors";
import { Actor } from "@/domain/access/actor.vo";
import type { SessionTokenGateway } from "@/domain/user/session-token.gateway";
import type { HttpRequest } from "@/infra/http/types";

const BEARER = /^Bearer\s+(.+)$/i;

/**
 * Only identifies the caller. Role and ownership checks live in the use cases
 * (assertOrganizer / assertOwnedBy), so anonymous routes keep working.
 */
export class SessionAuthenticator {
  constructor(private readonly tokens: SessionTokenGateway) {}

  async authenticate(req: HttpRequest): Promise<Actor | undefined> {
    const token = bearerToken(req.headers["authorization"]);
    if (token === undefined) return undefined;

    const claims = await this.tokens.verify(token);
    if (!claims) throw new UnauthenticatedError("Invalid or expired session token: expected a JWT signed by this backend");
    return Actor.create({ id: claims.id, role: claims.role });
  }
}

function bearerToken(header: string | string[] | undefined): string | undefined {
  if (typeof header !== "string") return undefined;
  return BEARER.exec(header)?.[1]?.trim();
}
