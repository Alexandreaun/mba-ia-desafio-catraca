import { ConflictError, DomainError, InvalidRequestError, NotFoundError } from "@/domain/_shared/errors";

export class EventNotFoundError extends NotFoundError {
  readonly code = "event_not_found";
  readonly status = 404;

  constructor(eventId: string) {
    super(`Event not found: "${eventId}". Expected the UUID of an event owned by the caller`);
  }
}

export class InvalidEventError extends InvalidRequestError {
  constructor(field: string, value: unknown, expected: string) {
    super(`Invalid event ${field}: ${JSON.stringify(value)}. Expected ${expected}`);
  }
}

export class EventInPastError extends DomainError {
  readonly code = "event_in_past";
  readonly status = 422;

  constructor(startsAt: Date, now: Date) {
    super(`Event start ${startsAt.toISOString()} is not in the future. Expected a date after ${now.toISOString()}`);
  }
}

export class CapacityBelowOccupiedError extends ConflictError {
  readonly code = "capacity_below_occupied";
  readonly status = 409;

  constructor(capacity: number, occupiedSeats: number) {
    super(`Capacity ${capacity} is below the ${occupiedSeats} occupied seats. Expected a capacity of at least ${occupiedSeats}`);
  }
}

export class EventCancelledError extends ConflictError {
  readonly code = "event_cancelled";
  readonly status = 409;

  constructor(eventId: string) {
    super(`Event "${eventId}" is cancelled and cannot be changed. Expected a draft or published event`);
  }
}

export class EventAlreadyCancelledError extends ConflictError {
  readonly code = "event_already_cancelled";
  readonly status = 409;

  constructor(eventId: string) {
    super(`Event "${eventId}" is already cancelled. Expected a published event`);
  }
}

export class EventNotPublishedError extends ConflictError {
  readonly code = "event_not_published";
  readonly status = 409;

  constructor(eventId: string) {
    super(`Event "${eventId}" is a draft and cannot be cancelled. Expected a published event`);
  }
}

export class EventAlreadyPublishedError extends ConflictError {
  readonly code = "event_already_published";
  readonly status = 409;

  constructor(eventId: string) {
    super(`Event "${eventId}" is already published. Expected a draft event`);
  }
}
