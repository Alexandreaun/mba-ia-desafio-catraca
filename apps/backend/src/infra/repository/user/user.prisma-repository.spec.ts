import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { User } from "@/domain/user/user.entity";
import { createTestPrisma, resetDatabase } from "../../../../tests/_shared/db";
import { UserPrismaRepository } from "./user.prisma-repository";

const prisma = createTestPrisma();
const repository = new UserPrismaRepository(prisma);

describe("UserPrismaRepository", () => {
  beforeEach(() => resetDatabase(prisma));
  afterAll(() => prisma.$disconnect());

  it("saves and finds a user by id and by email", async () => {
    const user = User.create({ name: "Nova Conta", email: "nova.conta@example.com", passwordHash: "hash" });

    await repository.save(user);

    expect((await repository.findById(user.id))?.email).toBe("nova.conta@example.com");
    expect((await repository.findByEmail("NOVA.CONTA@example.com"))?.id).toBe(user.id);
  });

  it("returns null for unknown email and deletes", async () => {
    const user = User.create({ name: "Nova Conta", email: "x@example.com", passwordHash: "hash" });
    await repository.save(user);

    await repository.delete(user.id);

    expect(await repository.findByEmail("x@example.com")).toBeNull();
  });
});
