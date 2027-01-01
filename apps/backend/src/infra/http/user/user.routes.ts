import type { HttpRoute } from "@/infra/http/types";
import type { AuthenticateUserHandler } from "./authenticate-user.handler";
import type { RegisterUserHandler } from "./register-user.handler";

export type UserHttpDeps = {
  registerUserHandler: RegisterUserHandler;
  authenticateUserHandler: AuthenticateUserHandler;
};

export const userRoutes = (deps: UserHttpDeps): HttpRoute[] => [
  { method: "POST", path: "/api/auth/register", handler: deps.registerUserHandler },
  { method: "POST", path: "/api/auth/login", handler: deps.authenticateUserHandler },
];
