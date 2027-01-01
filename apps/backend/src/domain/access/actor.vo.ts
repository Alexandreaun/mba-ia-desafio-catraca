import { ForbiddenError, UnauthenticatedError, type NotFoundError } from "@/domain/_shared/errors";

export const ACTOR_ROLES = ["PARTICIPANT", "ORGANIZER"] as const;
export type ActorRole = (typeof ACTOR_ROLES)[number];

/** Who is calling a use case: the authenticated account id and its role. */
export class Actor {
  private constructor(
    readonly id: string,
    readonly role: ActorRole,
  ) {}

  static create(props: { id: string; role: ActorRole }): Actor {
    return new Actor(props.id, props.role);
  }

  get isOrganizer(): boolean {
    return this.role === "ORGANIZER";
  }

  equals(other: Actor): boolean {
    return this.id === other.id && this.role === other.role;
  }
}

export function assertOrganizer(actor: Actor | undefined): asserts actor is Actor {
  if (!actor) throw new UnauthenticatedError();
  if (!actor.isOrganizer) {
    throw new ForbiddenError(`Forbidden: actor role "${actor.role}" is not "ORGANIZER"`);
  }
}

/**
 * A resource owned by someone else must look exactly like a missing one,
 * so the caller passes the same not-found error it throws for unknown ids.
 */
export function assertOwnedBy(ownerId: string, actorId: string, notFound: NotFoundError): void {
  if (ownerId !== actorId) throw notFound;
}
