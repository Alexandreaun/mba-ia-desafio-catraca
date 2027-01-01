import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { Event } from "@/domain/event/event.entity";
import { PrismaUnitOfWork } from "@/infra/persistence/prisma-unit-of-work";
import { seedAccounts } from "../../../../prisma/seed";
import { createTestPrisma, resetDatabase } from "../../../../tests/_shared/db";
import { seedEventScenario, type EventScenario } from "../../../../tests/_shared/builders/event-scenario.builder";
import { EventPrismaRepository } from "./event.prisma-repository";

const prisma = createTestPrisma();
const repository = new EventPrismaRepository(prisma);
const uow = new PrismaUnitOfWork(prisma);
const NOW = new Date();
let scenario: EventScenario;

describe("EventPrismaRepository", () => {
  beforeEach(async () => {
    await resetDatabase(prisma);
    await seedAccounts(prisma);
    scenario = await seedEventScenario(prisma);
  });
  afterAll(() => prisma.$disconnect());

  it("saves a new event and restores it", async () => {
    const startsAt = new Date(NOW.getTime() + 86_400_000).toISOString();
    const event = Event.create({ organizerId: scenario.orgA, name: "Samba de Roda", startsAt, venue: "Bar do Nilo", capacity: 30, priceCents: 4000 }, NOW);

    await repository.save(event);

    const found = await repository.findById(event.id);
    expect([found?.name, found?.status, found?.startsAt.toISOString()]).toEqual(["Samba de Roda", "DRAFT", startsAt]);
  });

  it("returns null for malformed and unknown ids, and deletes", async () => {
    expect(await repository.findById("abc")).toBeNull();
    expect(await repository.findByIdForUpdate("00000000-0000-0000-0000-000000000000")).toBeNull();
    await repository.delete(scenario.evtRascunho);
    expect(await repository.findById(scenario.evtRascunho)).toBeNull();
  });

  it("concurrent capacity edit and cancel serialize on the event row", async () => {
    const order: string[] = [];
    let releaseFirst: () => void = () => undefined;
    const firstHoldsLock = new Promise<void>((resolve) => (releaseFirst = resolve));

    const first = uow.run(async () => {
      await repository.findByIdForUpdate(scenario.evtPublicado);
      order.push("first-locked");
      await firstHoldsLock;
      order.push("first-commit");
    });
    await waitFor(() => order.includes("first-locked"));
    const second = uow.run(async () => {
      await repository.findByIdForUpdate(scenario.evtPublicado);
      order.push("second-locked");
    });
    await new Promise((resolve) => setTimeout(resolve, 200));
    releaseFirst();
    await Promise.all([first, second]);

    expect(order).toEqual(["first-locked", "first-commit", "second-locked"]);
  });
});

async function waitFor(condition: () => boolean): Promise<void> {
  while (!condition()) await new Promise((resolve) => setTimeout(resolve, 10));
}
