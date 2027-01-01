import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ForbiddenError, NotFoundError, UnauthenticatedError } from "@/domain/_shared/errors";
import { assertOwnedBy } from "@/domain/access/actor.vo";
import { EmailAlreadyRegisteredError, InvalidCredentialsError, InvalidPasswordError } from "@/domain/user/errors";
import { toHttpResponse } from "./error-handler";

class EventNotFoundError extends NotFoundError {
  readonly code = "event_not_found";
  readonly status = 404;
}

describe("toHttpResponse", () => {
  it.each([
    [new UnauthenticatedError(), 401, "unauthenticated"],
    [new ForbiddenError(), 403, "forbidden"],
    [new InvalidPasswordError(7), 422, "invalid_request"],
    [new EmailAlreadyRegisteredError("x@y.z"), 409, "email_already_registered"],
    [new InvalidCredentialsError(), 401, "invalid_credentials"],
  ])("maps %s to { error }", (error, status, code) => {
    expect(toHttpResponse(error)).toEqual({ status, body: { error: code } });
  });

  it("maps zod errors to invalid_request", () => {
    const result = z.object({ name: z.string() }).safeParse({});

    expect(toHttpResponse(result.error)).toEqual({ status: 422, body: { error: "invalid_request" } });
  });

  it("maps unknown errors to internal_error", () => {
    expect(toHttpResponse(new Error("boom"))).toEqual({ status: 500, body: { error: "internal_error" } });
  });

  it("maps not-found identically for missing and foreign resources", () => {
    const missing = toHttpResponse(new EventNotFoundError("Event not found: 1"));
    let foreign: unknown;
    try {
      assertOwnedBy("org-a", "org-b", new EventNotFoundError("Event not found: 1"));
    } catch (error) {
      foreign = toHttpResponse(error);
    }

    expect(foreign).toEqual(missing);
    expect(missing).toEqual({ status: 404, body: { error: "event_not_found" } });
  });
});
