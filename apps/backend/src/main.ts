import { pathToFileURL } from "node:url";
import { PrismaClient } from "@prisma/client";
import type { FastifyInstance } from "fastify";

import { config } from "@/config/env";
import { GetHelloUseCase } from "@/usecase/hello/get-hello.usecase";
import { GetHealthUseCase } from "@/usecase/health/get-health.usecase";
import { RegisterUserUseCase } from "@/usecase/user/register-user.usecase";
import { AuthenticateUserUseCase } from "@/usecase/user/authenticate-user.usecase";
import { PrismaDatabaseHealthGateway } from "@/infra/gateway/prisma-database-health.gateway";
import { BcryptPasswordHasherGateway } from "@/infra/gateway/bcrypt-password-hasher.gateway";
import { JoseSessionTokenGateway } from "@/infra/gateway/jose-session-token.gateway";
import { UserPrismaRepository } from "@/infra/repository/user/user.prisma-repository";
import { GetHelloHandler } from "@/infra/http/hello/get-hello.handler";
import { GetHealthHandler } from "@/infra/http/health/get-health.handler";
import { RegisterUserHandler } from "@/infra/http/user/register-user.handler";
import { AuthenticateUserHandler } from "@/infra/http/user/authenticate-user.handler";
import { SessionAuthenticator } from "@/infra/http/middleware/auth";
import { buildHttpRoutes } from "@/infra/http/index";
import { buildFastifyServer } from "@/infra/http/fastify-server";

export function bootstrap(): Promise<FastifyInstance> {
  const prisma = new PrismaClient({ datasources: { db: { url: config.databaseUrl } } });

  const databaseHealth = new PrismaDatabaseHealthGateway(prisma);
  const users = new UserPrismaRepository(prisma);
  const hasher = new BcryptPasswordHasherGateway();
  const tokens = new JoseSessionTokenGateway(config.authJwtSecret);

  const getHello = new GetHelloUseCase();
  const getHealth = new GetHealthUseCase(databaseHealth);
  const registerUser = new RegisterUserUseCase(users, hasher, tokens);
  const authenticateUser = new AuthenticateUserUseCase(users, hasher, tokens);

  const routes = buildHttpRoutes({
    getHelloHandler: new GetHelloHandler(getHello),
    getHealthHandler: new GetHealthHandler(getHealth),
    registerUserHandler: new RegisterUserHandler(registerUser),
    authenticateUserHandler: new AuthenticateUserHandler(authenticateUser),
  });
  const authenticator = new SessionAuthenticator(tokens);
  const app = buildFastifyServer({ routes, authenticator, logger: { level: config.logLevel } });

  app.addHook("onClose", () => prisma.$disconnect());
  return Promise.resolve(app);
}

async function start(): Promise<void> {
  const app = await bootstrap();
  await app.listen({ port: config.port, host: "0.0.0.0" });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await start();
}
