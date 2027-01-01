import { UnauthenticatedError } from "@/domain/_shared/errors";
import type { Actor } from "@/domain/access/actor.vo";
import type { HttpRequest } from "@/infra/http/types";

/**
 * Body validation must not leak a 422 to anonymous callers, so handlers that parse a body
 * check authentication first. Role and ownership stay in the use cases.
 */
export function requireActor(req: HttpRequest): Actor {
  if (!req.user) throw new UnauthenticatedError();
  return req.user;
}
