export abstract class AppError extends Error {
  abstract readonly code: string;
  abstract readonly status: number;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

// Categories by semantics; concrete errors per feature extend them.
export abstract class DomainError extends AppError {}
export abstract class NotFoundError extends AppError {}
export abstract class ConflictError extends AppError {}

export class UnauthenticatedError extends AppError {
  readonly code = "unauthenticated";
  readonly status = 401;

  constructor(message = "Authentication required: expected a valid session token") {
    super(message);
  }
}

export class ForbiddenError extends AppError {
  readonly code = "forbidden";
  readonly status = 403;

  constructor(message = "Forbidden: the actor role does not allow this operation") {
    super(message);
  }
}

export class InvalidRequestError extends DomainError {
  readonly code = "invalid_request";
  readonly status = 422;
}

export class UnexpectedAppError extends AppError {
  readonly code = "internal_error";
  readonly status = 500;
}
