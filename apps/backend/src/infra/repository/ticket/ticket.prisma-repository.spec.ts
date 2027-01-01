import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { Ticket } from "@/domain/ticket/ticket.entity";
import { seedAccounts } from "../../../../prisma/seed";
import { createTestPrisma, resetDatabase } from "../../../../tests/_shared/db";
import { seedEventScenario, type EventScenario } from "../../../../tests/_shared/builders/event-scenario.builder";
import { TicketPrismaRepository } from "./ticket.prisma-repository";

const prisma = createTestPrisma();
const repository = new TicketPrismaRepository(prisma);
let scenario: EventScenario;

describe("TicketPrismaRepository", () => {
  beforeEach(async () => {
    await resetDatabase(prisma);
    await seedAccounts(prisma);
    scenario = await seedEventScenario(prisma);
  });
  afterAll(() => prisma.$disconnect());

  it("counts pending and confirmed as occupied", async () => {
    expect(await repository.countOccupiedByEvent(scenario.evtPublicado)).toBe(3);
  });

  it("cancels pending and refunds confirmed in one statement, leaving declined untouched", async () => {
    const counts = await repository.cancelAllForEvent(scenario.evtPublicado);

    expect(counts).toEqual({ cancelled: 1, refunded: 2 });
    const statuses = await prisma.ticket.findMany({ where: { eventId: scenario.evtPublicado }, orderBy: { code: "asc" }, select: { code: true, status: true } });
    expect(statuses).toEqual([
      { code: "CONF0001", status: "REFUNDED" },
      { code: "CONF0002", status: "REFUNDED" },
      { code: "PEND0001", status: "CANCELLED" },
      { code: "RECU0001", status: "DECLINED" },
    ]);
  });

  it("settles only a pending ticket", async () => {
    expect(await repository.settleIfPending(scenario.tktPendente, "CONFIRMED")).toBe(true);
    expect(await repository.settleIfPending(scenario.tktPendente, "DECLINED")).toBe(false);
    expect(await repository.settleIfPending("abc", "DECLINED")).toBe(false);
    expect((await repository.findById(scenario.tktPendente))?.status).toBe("CONFIRMED");
  });

  it("saves, restores the buyer and deletes", async () => {
    const ticket = Ticket.create({ eventId: scenario.evtPublicado, code: "NOVO0001", pricePaidCents: 3000, buyer: { participantId: null, buyerEmail: "p@example.com" } });

    await repository.save(ticket);
    expect((await repository.findById(ticket.id))?.buyer).toEqual({ participantId: null, buyerEmail: "p@example.com" });
    expect((await repository.findById(scenario.tktConfirmado1))?.buyer.participantId).toBe(scenario.participante);
    await repository.delete(ticket.id);
    expect(await repository.findById(ticket.id)).toBeNull();
    expect(await repository.findById("abc")).toBeNull();
  });
});
