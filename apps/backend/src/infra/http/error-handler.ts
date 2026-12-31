import { ZodError } from "zod";
import { AppError } from "@/domain/_shared/errors";
import type { HttpResponse } from "./types";

type FrameworkClientError = { statusCode: number };

/** Single API error shape for the whole project: `{ "error": "<code>" }`. */
export function toHttpResponse(error: unknown): HttpResponse {
  if (error instanceof AppError) return errorBody(error.status, error.code);
  if (error instanceof ZodError) return errorBody(422, "invalid_request");
  if (isFrameworkClientError(error)) return errorBody(error.statusCode, "invalid_request");
  return errorBody(500, "internal_error");
}

function errorBody(status: number, code: string): HttpResponse {
  return { status, body: { error: code } };
}

// Fastify rejects malformed JSON or bad content types before any handler runs.
function isFrameworkClientError(error: unknown): error is FrameworkClientError {
  if (typeof error !== "object" || error === null || !("statusCode" in error)) return false;
  const { statusCode } = error as { statusCode: unknown };
  return typeof statusCode === "number" && statusCode >= 400 && statusCode < 500;
}
