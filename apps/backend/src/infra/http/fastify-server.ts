import Fastify, {
  type FastifyInstance,
  type FastifyReply,
  type FastifyRequest,
} from "fastify";
import type { Actor } from "@/domain/access/actor.vo";
import { toHttpResponse } from "./error-handler";
import type { HttpMethod, HttpRequest, HttpRoute } from "./types";

type Authenticator = { authenticate(req: HttpRequest): Promise<Actor | undefined> };

type BuildFastifyServerInput = {
  routes: HttpRoute[];
  logger: { level: "debug" | "info" | "warn" | "error" };
  authenticator?: Authenticator;
};

const anonymous: Authenticator = { authenticate: () => Promise.resolve(undefined) };

export function buildFastifyServer(input: BuildFastifyServerInput): FastifyInstance {
  const app = Fastify({ logger: input.logger });
  registerErrorHandler(app);
  registerRoutes(app, input.routes, input.authenticator ?? anonymous);
  return app;
}

function registerRoutes(app: FastifyInstance, routes: HttpRoute[], authenticator: Authenticator): void {
  for (const route of routes) {
    app.route({
      method: route.method,
      url: route.path,
      handler: async (request, reply) => handleRoute(route, authenticator, request, reply),
    });
  }
}

function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((error, request, reply) => {
    request.log.error({ err: error }, "request failed");
    const response = toHttpResponse(error);
    void reply.status(response.status).send(response.body);
  });
}

async function handleRoute(
  route: HttpRoute,
  authenticator: Authenticator,
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<unknown> {
  const httpRequest = toHttpRequest(route.method, request);
  const user = await authenticator.authenticate(httpRequest);
  const response = await route.handler.handle(user ? { ...httpRequest, user } : httpRequest);
  void reply.status(response.status);
  setHeaders(reply, response.headers);
  return response.body ?? null;
}

function toHttpRequest(method: HttpMethod, request: FastifyRequest): HttpRequest {
  return {
    method,
    path: request.url,
    params: toStringRecord(request.params),
    query: toQueryRecord(request.query),
    body: request.body,
    headers: request.headers,
  };
}

function toStringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object") return {};
  return value as Record<string, string>;
}

function toQueryRecord(value: unknown): Record<string, string | string[] | undefined> {
  if (!value || typeof value !== "object") return {};
  return value as Record<string, string | string[] | undefined>;
}

function setHeaders(reply: FastifyReply, headers: Record<string, string> | undefined): void {
  if (!headers) return;
  for (const [key, value] of Object.entries(headers)) void reply.header(key, value);
}
