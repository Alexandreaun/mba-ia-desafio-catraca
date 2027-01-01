-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('PENDING', 'CONFIRMED', 'DECLINED', 'CANCELLED', 'REFUNDED');

-- CreateTable
CREATE TABLE "events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "organizer_id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "venue" VARCHAR(160) NOT NULL,
    "starts_at" TIMESTAMPTZ NOT NULL,
    "capacity" INTEGER NOT NULL,
    "price_cents" INTEGER NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'DRAFT',
    "published_at" TIMESTAMPTZ,
    "cancelled_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_events" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tickets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "event_id" UUID NOT NULL,
    "code" VARCHAR(8) NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'PENDING',
    "price_paid_cents" INTEGER NOT NULL,
    "participant_id" UUID,
    "buyer_email" VARCHAR(254),
    "checked_in" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_tickets" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ix_events_organizer_starts" ON "events"("organizer_id", "starts_at");

-- CreateIndex
CREATE INDEX "ix_events_status_starts" ON "events"("status", "starts_at");

-- CreateIndex
CREATE UNIQUE INDEX "uq_tickets_code" ON "tickets"("code");

-- CreateIndex
CREATE INDEX "ix_tickets_event_status" ON "tickets"("event_id", "status");

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "fk_events_organizer" FOREIGN KEY ("organizer_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "fk_tickets_event" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "fk_tickets_participant" FOREIGN KEY ("participant_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Hand-written checks (Prisma cannot express them): defense in depth behind the domain rules.
ALTER TABLE "events" ADD CONSTRAINT "ck_events_capacity" CHECK ("capacity" >= 1);
ALTER TABLE "events" ADD CONSTRAINT "ck_events_price" CHECK ("price_cents" > 0);
ALTER TABLE "tickets" ADD CONSTRAINT "ck_tickets_price" CHECK ("price_paid_cents" > 0);
ALTER TABLE "tickets" ADD CONSTRAINT "ck_tickets_buyer" CHECK ("participant_id" IS NOT NULL OR "buyer_email" IS NOT NULL);
