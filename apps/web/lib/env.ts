import "server-only";

const DEFAULT_BACKEND_URL = "http://localhost:4000";
const MIN_SECRET_LENGTH = 32;

export function backendUrl(): string {
  return process.env["BACKEND_INTERNAL_URL"] ?? DEFAULT_BACKEND_URL;
}

export function authJwtSecret(): string {
  const secret = process.env["AUTH_JWT_SECRET"] ?? "";
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`AUTH_JWT_SECRET has ${secret.length} characters; expected at least ${MIN_SECRET_LENGTH}. Run ./scripts/init.sh.`);
  }
  return secret;
}

export function isProduction(): boolean {
  return process.env["NODE_ENV"] === "production";
}
