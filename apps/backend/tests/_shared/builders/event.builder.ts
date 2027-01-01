import type { EventStatus, PrismaClient } from "@prisma/client";

const DAY_MS = 24 * 60 * 60 * 1000;

export type EventOverrides = {
  organizerId: string;
  name?: string;
  venue?: string;
  /** Days from now; negative means the start already passed. */
  startsInDays?: number;
  capacity?: number;
  priceCents?: number;
  status?: EventStatus;
};

/** Writes straight to the table, bypassing domain rules, so tests can set up past or cancelled events. */
export async function buildEvent(prisma: PrismaClient, overrides: EventOverrides): Promise<{ id: string }> {
  const now = new Date();
  const status = overrides.status ?? "DRAFT";
  return prisma.event.create({
    select: { id: true },
    data: {
      organizerId: overrides.organizerId,
      name: overrides.name ?? "Domingo de Choro",
      venue: overrides.venue ?? "Bar do Nilo, São Paulo",
      startsAt: new Date(now.getTime() + (overrides.startsInDays ?? 30) * DAY_MS),
      capacity: overrides.capacity ?? 10,
      priceCents: overrides.priceCents ?? 3000,
      status,
      publishedAt: status === "DRAFT" ? null : now,
      cancelledAt: status === "CANCELLED" ? now : null,
    },
  });
}
