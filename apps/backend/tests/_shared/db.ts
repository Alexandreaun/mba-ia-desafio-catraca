import { PrismaClient } from "@prisma/client";

const TEST_DB_SUFFIX = "_test";

function testDatabaseUrl(): string {
  const url = process.env["DATABASE_URL"] ?? "";
  // Guard: integration tests truncate tables, so they must never hit the dev database.
  if (!new URL(url).pathname.endsWith(TEST_DB_SUFFIX)) {
    throw new Error(`Refusing to run integration tests on "${url}". Expected a database ending in "${TEST_DB_SUFFIX}"; run ./scripts/init.sh to create apps/backend/.env.test`);
  }
  return url;
}

export function createTestPrisma(): PrismaClient {
  return new PrismaClient({ datasources: { db: { url: testDatabaseUrl() } } });
}

export async function resetDatabase(prisma: PrismaClient): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "tickets", "events", "users" CASCADE');
}
