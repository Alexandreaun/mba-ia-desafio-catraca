import { helloRoutes, type HelloHttpDeps } from "./hello/hello.routes";
import { healthRoutes, type HealthHttpDeps } from "./health/health.routes";
import { userRoutes, type UserHttpDeps } from "./user/user.routes";
import type { HttpRoute } from "./types";

export type HttpDeps = HelloHttpDeps & HealthHttpDeps & UserHttpDeps;

export const buildHttpRoutes = (deps: HttpDeps): HttpRoute[] => [
  ...healthRoutes(deps),
  ...helloRoutes(deps),
  ...userRoutes(deps),
];
