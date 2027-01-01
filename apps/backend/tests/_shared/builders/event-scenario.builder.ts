import "dotenv/config";
import { pathToFileURL } from "node:url";
import { PrismaClient } from "@prisma/client";
import { buildEvent } from "./event.builder";
import { buildTicket } from "./ticket.builder";

/** Handles named exactly as in the F03 contract Prerequisites. */
export type EventScenario = {
  orgA: string;
  orgB: string;
  participante: string;
  evtRascunho: string;
  evtRascunhoVencido: string;
  evtPublicado: string;
  evtCancelado: string;
  evtOrgB: string;
  tktConfirmado1: string;
  tktConfirmado2: string;
  tktPendente: string;
  tktRecusado: string;
};

const NILO = "Bar do Nilo, São Paulo";

/**
 * Replaces every event and ticket with the F03 contract state, relative to "now".
 * Accounts are not created here: they come from the regular seed (prisma/seed.ts),
 * so the scenario never duplicates them. Run it with `npx tsx tests/_shared/builders/event-scenario.builder.ts`.
 */
export async function seedEventScenario(prisma: PrismaClient): Promise<EventScenario> {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "tickets", "events"');
  const accounts = await accountIds(prisma);
  const events = await createEvents(prisma, accounts.orgA, accounts.orgB);
  const tickets = await createTickets(prisma, events.evtPublicado, events.evtCancelado, accounts.participante);
  return { ...accounts, ...events, ...tickets };
}

async function accountIds(prisma: PrismaClient): Promise<Pick<EventScenario, "orgA" | "orgB" | "participante">> {
  const find = async (email: string): Promise<string> => {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error(`Seed account "${email}" not found. Expected the accounts of prisma/seed.ts; run ./scripts/init.sh first`);
    return user.id;
  };
  return { orgA: await find("ana@catraca.dev"), orgB: await find("bruno@catraca.dev"), participante: await find("carla@catraca.dev") };
}

async function createEvents(prisma: PrismaClient, orgA: string, orgB: string) {
  const event = async (overrides: Parameters<typeof buildEvent>[1]): Promise<string> => (await buildEvent(prisma, overrides)).id;
  return {
    evtRascunho: await event({ organizerId: orgA, name: "Carnaval no Balcão", startsInDays: 30, venue: NILO, capacity: 150, priceCents: 3500 }),
    evtRascunhoVencido: await event({ organizerId: orgA, name: "Forró Vencido", startsInDays: -1, venue: NILO, capacity: 50, priceCents: 2000 }),
    evtPublicado: await event({ organizerId: orgA, name: "Domingo de Choro", startsInDays: 20, venue: NILO, capacity: 10, priceCents: 3000, status: "PUBLISHED" }),
    evtCancelado: await event({ organizerId: orgA, name: "Noite Autoral", startsInDays: 25, venue: "Garagem Lagoinha, Belo Horizonte", capacity: 100, priceCents: 3000, status: "CANCELLED" }),
    evtOrgB: await event({ organizerId: orgB, name: "Oficina de Pandeiro", startsInDays: 40, venue: NILO, capacity: 20, priceCents: 6000, status: "PUBLISHED" }),
  };
}

async function createTickets(prisma: PrismaClient, evtPublicado: string, evtCancelado: string, participante: string) {
  const ticket = async (overrides: Parameters<typeof buildTicket>[1]): Promise<string> => (await buildTicket(prisma, overrides)).id;
  await ticket({ eventId: evtCancelado, code: "ESTO0001", status: "REFUNDED", participantId: participante });
  await ticket({ eventId: evtCancelado, code: "ESTO0002", status: "REFUNDED", participantId: participante });
  return {
    tktConfirmado1: await ticket({ eventId: evtPublicado, code: "CONF0001", status: "CONFIRMED", participantId: participante }),
    tktConfirmado2: await ticket({ eventId: evtPublicado, code: "CONF0002", status: "CONFIRMED", participantId: participante }),
    tktPendente: await ticket({ eventId: evtPublicado, code: "PEND0001", status: "PENDING", buyerEmail: "ana.compradora@example.com" }),
    tktRecusado: await ticket({ eventId: evtPublicado, code: "RECU0001", status: "DECLINED", participantId: participante }),
  };
}

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    console.log(JSON.stringify(await seedEventScenario(prisma), null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
