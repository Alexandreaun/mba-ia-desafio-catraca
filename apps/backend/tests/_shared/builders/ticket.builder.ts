import { randomBytes } from "node:crypto";
import type { PrismaClient, TicketStatus } from "@prisma/client";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export type TicketOverrides = {
  eventId: string;
  code?: string;
  status?: TicketStatus;
  pricePaidCents?: number;
  participantId?: string;
  buyerEmail?: string;
};

export async function buildTicket(prisma: PrismaClient, overrides: TicketOverrides): Promise<{ id: string }> {
  const participantId = overrides.participantId ?? null;
  return prisma.ticket.create({
    select: { id: true },
    data: {
      eventId: overrides.eventId,
      code: overrides.code ?? randomCode(),
      status: overrides.status ?? "PENDING",
      pricePaidCents: overrides.pricePaidCents ?? 3000,
      participantId,
      buyerEmail: overrides.buyerEmail ?? (participantId ? null : "comprador@example.com"),
    },
  });
}

function randomCode(): string {
  return [...randomBytes(8)].map((byte) => ALPHABET[byte % ALPHABET.length]).join("");
}
