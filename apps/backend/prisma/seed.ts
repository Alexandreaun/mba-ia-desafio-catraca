import "dotenv/config";
import { pathToFileURL } from "node:url";
import { PrismaClient, type UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

type SeedAccount = { name: string; email: string; role: UserRole };

const SEED_PASSWORD = "catraca123";
const BCRYPT_COST = 10;

export const SEED_ACCOUNTS: readonly SeedAccount[] = [
  { name: "Ana Organizadora", email: "ana@catraca.dev", role: "ORGANIZER" },
  { name: "Bruno Organizador", email: "bruno@catraca.dev", role: "ORGANIZER" },
  { name: "Carla Participante", email: "carla@catraca.dev", role: "PARTICIPANT" },
];

/** Upsert by email so re-running never duplicates accounts nor fails. */
export async function seedAccounts(prisma: PrismaClient): Promise<void> {
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, BCRYPT_COST);
  for (const account of SEED_ACCOUNTS) {
    await prisma.user.upsert({
      where: { email: account.email },
      create: { ...account, passwordHash },
      update: { name: account.name, role: account.role, passwordHash },
    });
  }
}

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    await seedAccounts(prisma);
    console.log(`Seed complete: ${SEED_ACCOUNTS.map((account) => account.email).join(", ")}`);
  } finally {
    await prisma.$disconnect();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await main();
}
