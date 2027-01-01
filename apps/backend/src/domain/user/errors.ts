import { ConflictError, InvalidRequestError, AppError } from "@/domain/_shared/errors";

export class InvalidNameError extends InvalidRequestError {
  constructor(value: string) {
    super(`Invalid name: "${value}". Expected 2 to 120 characters after trim`);
  }
}

export class InvalidEmailError extends InvalidRequestError {
  constructor(value: string) {
    super(`Invalid email: "${value}". Expected a valid address up to 254 characters`);
  }
}

export class InvalidPasswordError extends InvalidRequestError {
  constructor(length: number) {
    super(`Invalid password with ${length} characters. Expected 8 to 72 characters`);
  }
}

export class EmailAlreadyRegisteredError extends ConflictError {
  readonly code = "email_already_registered";
  readonly status = 409;

  constructor(email: string) {
    super(`Email already registered: "${email}"`);
  }
}

export class InvalidCredentialsError extends AppError {
  readonly code = "invalid_credentials";
  readonly status = 401;

  constructor() {
    super("Invalid credentials: expected a registered email and its password");
  }
}
