import type { PrismaClient } from "@prisma/client";
import type { UnitOfWork } from "@/domain/_shared/unit-of-work";
import { runInTransaction } from "./transaction-context";

/** Repositories and queries pick the transaction client up from the async context. */
export class PrismaUnitOfWork implements UnitOfWork {
  constructor(private readonly prisma: PrismaClient) {}

  run<T>(work: () => Promise<T>): Promise<T> {
    return this.prisma.$transaction((tx) => runInTransaction(tx, work));
  }
}
