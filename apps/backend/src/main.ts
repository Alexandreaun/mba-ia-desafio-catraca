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
import { PrismaUnitOfWork } from "@/infra/persistence/prisma-unit-of-work";
import { SystemClockGateway } from "@/infra/gateway/system-clock.gateway";
import { EventPrismaRepository } from "@/infra/repository/event/event.prisma-repository";
import { TicketPrismaRepository } from "@/infra/repository/ticket/ticket.prisma-repository";
import { EventPrismaQueries } from "@/infra/queries/event/event.prisma-queries";
import { CreateEventUseCase } from "@/usecase/event/create-event.usecase";
import { UpdateEventUseCase } from "@/usecase/event/update-event.usecase";
import { PublishEventUseCase } from "@/usecase/event/publish-event.usecase";
import { CancelEventUseCase } from "@/usecase/event/cancel-event.usecase";
import { ListOrganizerEventsUseCase } from "@/usecase/event/list-organizer-events.usecase";
import { GetOrganizerEventUseCase } from "@/usecase/event/get-organizer-event.usecase";
import { ListOnSaleEventsUseCase } from "@/usecase/event/list-on-sale-events.usecase";
import { GetOnSaleEventUseCase } from "@/usecase/event/get-on-sale-event.usecase";
import { SettleTicketPaymentUseCase } from "@/usecase/ticket/settle-ticket-payment.usecase";
import { ListOrganizerEventsHandler } from "@/infra/http/event/list-organizer-events.handler";
import { CreateEventHandler } from "@/infra/http/event/create-event.handler";
import { GetOrganizerEventHandler } from "@/infra/http/event/get-organizer-event.handler";
import { UpdateEventHandler } from "@/infra/http/event/update-event.handler";
import { PublishEventHandler } from "@/infra/http/event/publish-event.handler";
import { CancelEventHandler } from "@/infra/http/event/cancel-event.handler";

/**
 * Event use cases over one Prisma client. Exported so the in-process consumers
 * (storefront F02, purchase F04, partner API F05) and contract checks share this wiring.
 */
export function buildEventServices(prisma: PrismaClient) {
  const uow = new PrismaUnitOfWork(prisma);
  const events = new EventPrismaRepository(prisma);
  const tickets = new TicketPrismaRepository(prisma);
  const queries = new EventPrismaQueries(prisma);
  const clock = new SystemClockGateway();
  return {
    createEvent: new CreateEventUseCase(events, clock),
    updateEvent: new UpdateEventUseCase(uow, events, tickets, clock),
    publishEvent: new PublishEventUseCase(uow, events, tickets, clock),
    cancelEvent: new CancelEventUseCase(uow, events, tickets, clock),
    listOrganizerEvents: new ListOrganizerEventsUseCase(queries),
    getOrganizerEvent: new GetOrganizerEventUseCase(queries),
    listOnSaleEvents: new ListOnSaleEventsUseCase(queries),
    getOnSaleEvent: new GetOnSaleEventUseCase(queries),
    settleTicketPayment: new SettleTicketPaymentUseCase(tickets),
  };
}

export function bootstrap(): Promise<FastifyInstance> {
  const prisma = new PrismaClient({ datasources: { db: { url: config.databaseUrl } } });
  const eventServices = buildEventServices(prisma);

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
    listOrganizerEventsHandler: new ListOrganizerEventsHandler(eventServices.listOrganizerEvents),
    createEventHandler: new CreateEventHandler(eventServices.createEvent),
    getOrganizerEventHandler: new GetOrganizerEventHandler(eventServices.getOrganizerEvent),
    updateEventHandler: new UpdateEventHandler(eventServices.updateEvent),
    publishEventHandler: new PublishEventHandler(eventServices.publishEvent),
    cancelEventHandler: new CancelEventHandler(eventServices.cancelEvent),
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
