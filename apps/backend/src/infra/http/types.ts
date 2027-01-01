import type { Actor } from "@/domain/access/actor.vo";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type HttpRequest = {
  method: HttpMethod;
  path: string;
  params: Record<string, string>;
  query: Record<string, string | string[] | undefined>;
  body: unknown;
  headers: Record<string, string | string[] | undefined>;
  /** Set by the auth middleware when a valid bearer token was sent. */
  user?: Actor;
};

export type HttpResponse = {
  status: number;
  body?: unknown;
  headers?: Record<string, string>;
};

export type HttpRoute = {
  method: HttpMethod;
  path: string;
  handler: { handle(req: HttpRequest): Promise<HttpResponse> };
};
