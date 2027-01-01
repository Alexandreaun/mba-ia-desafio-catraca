import { afterAll, beforeEach, describe, expect, it } from "vitest";
import bcrypt from "bcryptjs";
import { createTestPrisma, resetDatabase } from "../tests/_shared/db";
import { SEED_ACCOUNTS, seedAccounts } from "./seed";

const prisma = createTestPrisma();

describe("seedAccounts", () => {
  beforeEach(() => resetDatabase(prisma));
  afterAll(() => prisma.$disconnect());

  it("seed is idempotent", async () => {
    await seedAccounts(prisma);
    await seedAccounts(prisma);

    expect(await prisma.user.count({ where: { role: "ORGANIZER" } })).toBe(2);
    expect(await prisma.user.count({ where: { role: "PARTICIPANT" } })).toBe(1);
  });

  it("every seeded account accepts the documented password", async () => {
    await seedAccounts(prisma);

    for (const account of SEED_ACCOUNTS) {
      const row = await prisma.user.findUniqueOrThrow({ where: { email: account.email } });
      await expect(bcrypt.compare("catraca123", row.passwordHash)).resolves.toBe(true);
    }
  });
});
