import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { assertOrganizer } from "@/domain/access/actor.vo";
import { BcryptPasswordHasherGateway } from "@/infra/gateway/bcrypt-password-hasher.gateway";
import { JoseSessionTokenGateway } from "@/infra/gateway/jose-session-token.gateway";
import { buildFastifyServer } from "@/infra/http/fastify-server";
import { SessionAuthenticator } from "@/infra/http/middleware/auth";
import type { HttpRoute } from "@/infra/http/types";
import { UserPrismaRepository } from "@/infra/repository/user/user.prisma-repository";
import { AuthenticateUserUseCase } from "@/usecase/user/authenticate-user.usecase";
import { RegisterUserUseCase } from "@/usecase/user/register-user.usecase";
import { createTestPrisma, resetDatabase } from "../../../../tests/_shared/db";
import { AuthenticateUserHandler } from "./authenticate-user.handler";
import { RegisterUserHandler } from "./register-user.handler";
import { userRoutes } from "./user.routes";

const prisma = createTestPrisma();
const tokens = new JoseSessionTokenGateway("s".repeat(32));
const app = buildApp();

const carla = { name: "Carla Participante", email: "carla@catraca.dev", password: "catraca123" };

describe("auth routes", () => {
  beforeEach(async () => {
    await resetDatabase(prisma);
    await post("/api/auth/register", carla);
  });
  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it("registers a participant and stores a hash", async () => {
    const response = await post("/api/auth/register", { name: "Nova Conta", email: "nova.conta@example.com", password: "senha1234" });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({ user: { name: "Nova Conta", email: "nova.conta@example.com", role: "PARTICIPANT" }, token: expect.any(String) });
    const row = await prisma.user.findUnique({ where: { email: "nova.conta@example.com" } });
    expect(row?.passwordHash).not.toBe("senha1234");
  });

  it("rejects a duplicated email with 409", async () => {
    const response = await post("/api/auth/register", { ...carla, name: "Outra", password: "senha1234" });

    expect(response.statusCode).toBe(409);
    expect(response.json()).toEqual({ error: "email_already_registered" });
    expect(await prisma.user.count({ where: { email: carla.email } })).toBe(1);
  });

  it.each([
    { name: "Curta", email: "c@example.com", password: "1234567" },
    { name: "Curta", email: "nao-e-email", password: "senha1234" },
    { email: "c@example.com", password: "senha1234" },
  ])("rejects invalid body %o with 422", async (body) => {
    const response = await post("/api/auth/register", body);

    expect(response.statusCode).toBe(422);
    expect(response.json()).toEqual({ error: "invalid_request" });
    expect(await prisma.user.count()).toBe(1);
  });

  it("logs in and returns the same 401 for wrong password and unknown email", async () => {
    const ok = await post("/api/auth/login", { email: carla.email, password: carla.password });
    const wrong = await post("/api/auth/login", { email: carla.email, password: "senha-errada" });
    const unknown = await post("/api/auth/login", { email: "ninguem@catraca.dev", password: carla.password });

    expect(ok.statusCode).toBe(200);
    expect(ok.json()).toMatchObject({ user: { name: carla.name, email: carla.email, role: "PARTICIPANT" } });
    expect([wrong.statusCode, wrong.body]).toEqual([401, JSON.stringify({ error: "invalid_credentials" })]);
    expect([unknown.statusCode, unknown.body]).toEqual([wrong.statusCode, wrong.body]);
  });

  it("protected routes answer 401 for tampered tokens and 403 for participants", async () => {
    const login = await post("/api/auth/login", { email: carla.email, password: carla.password });
    const { token } = login.json<{ token: string }>();

    const tampered = await app.inject({ method: "GET", url: "/organizer-only", headers: { authorization: "Bearer x.y.z" } });
    const anonymous = await app.inject({ method: "GET", url: "/organizer-only" });
    const participant = await app.inject({ method: "GET", url: "/organizer-only", headers: { authorization: `Bearer ${token}` } });

    expect([tampered.statusCode, tampered.json()]).toEqual([401, { error: "unauthenticated" }]);
    expect([anonymous.statusCode, anonymous.json()]).toEqual([401, { error: "unauthenticated" }]);
    expect([participant.statusCode, participant.json()]).toEqual([403, { error: "forbidden" }]);
  });
});

function post(url: string, payload: object) {
  return app.inject({ method: "POST", url, payload });
}

function buildApp(): FastifyInstance {
  const users = new UserPrismaRepository(prisma);
  const hasher = new BcryptPasswordHasherGateway();
  const routes = userRoutes({
    registerUserHandler: new RegisterUserHandler(new RegisterUserUseCase(users, hasher, tokens)),
    authenticateUserHandler: new AuthenticateUserHandler(new AuthenticateUserUseCase(users, hasher, tokens)),
  });
  return buildFastifyServer({
    routes: [...routes, organizerOnlyRoute()],
    authenticator: new SessionAuthenticator(tokens),
    logger: { level: "error" },
  });
}

function organizerOnlyRoute(): HttpRoute {
  return {
    method: "GET",
    path: "/organizer-only",
    handler: {
      handle: (req) => {
        assertOrganizer(req.user);
        return Promise.resolve({ status: 200, body: { ok: true } });
      },
    },
  };
}
