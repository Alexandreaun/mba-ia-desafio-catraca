import { describe, expect, it } from "vitest";
import { ForbiddenError, NotFoundError, UnauthenticatedError } from "@/domain/_shared/errors";
import { Actor, assertOrganizer, assertOwnedBy } from "./actor.vo";

class ResourceNotFoundError extends NotFoundError {
  readonly code = "resource_not_found";
  readonly status = 404;
}

const orgA = Actor.create({ id: "org-a", role: "ORGANIZER" });
const participant = Actor.create({ id: "participante", role: "PARTICIPANT" });

describe("assertOrganizer", () => {
  it("lets an organizer through", () => {
    expect(() => assertOrganizer(orgA)).not.toThrow();
  });

  it("rejects participant", () => {
    expect(() => assertOrganizer(participant)).toThrow(ForbiddenError);
  });

  it("rejects missing actor", () => {
    expect(() => assertOrganizer(undefined)).toThrow(UnauthenticatedError);
  });
});

describe("assertOwnedBy", () => {
  it("lets the owner through", () => {
    expect(() => assertOwnedBy("org-a", "org-a", new ResourceNotFoundError("x"))).not.toThrow();
  });

  it("throws the given not-found error", () => {
    const notFound = new ResourceNotFoundError("Resource not found: x");
    let thrown: unknown;
    try {
      assertOwnedBy("org-a", "org-b", notFound);
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBe(notFound);
  });
});

describe("Actor", () => {
  it("compares by id and role", () => {
    expect(orgA.equals(Actor.create({ id: "org-a", role: "ORGANIZER" }))).toBe(true);
    expect(orgA.equals(participant)).toBe(false);
  });
});
