import type { Prisma, PrismaClient } from "@prisma/client";
import { Id } from "@/domain/_shared/id.vo";
import type { Event } from "@/domain/event/event.entity";
import type { EventRepository } from "@/domain/event/event.repository";
import { currentTransaction } from "@/infra/persistence/transaction-context";
import { EventMapper } from "./event.mapper";

type Client = PrismaClient | Prisma.TransactionClient;

export class EventPrismaRepository implements EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Event | null> {
    if (!Id.isUuid(id)) return null;
    const row = await this.client().event.findUnique({ where: { id } });
    return row ? EventMapper.toDomain(row) : null;
  }

  async findByIdForUpdate(id: string): Promise<Event | null> {
    if (!Id.isUuid(id)) return null;
    const client = this.client();
    // Row lock held until the UnitOfWork commits; outside one it is released immediately.
    await client.$queryRaw`SELECT id FROM events WHERE id = ${id}::uuid FOR UPDATE`;
    const row = await client.event.findUnique({ where: { id } });
    return row ? EventMapper.toDomain(row) : null;
  }

  async save(event: Event): Promise<void> {
    const data = EventMapper.toPersistence(event);
    await this.client().event.upsert({ where: { id: data.id }, create: data, update: data });
  }

  async delete(id: string): Promise<void> {
    await this.client().event.deleteMany({ where: { id } });
  }

  private client(): Client {
    return currentTransaction<Client>(this.prisma);
  }
}
