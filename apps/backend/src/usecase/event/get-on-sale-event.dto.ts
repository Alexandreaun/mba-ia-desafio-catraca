import type { OnSaleEvent } from "@/domain/event/event.queries";

export type GetOnSaleEventInput = { eventId: string };

export type GetOnSaleEventOutput = OnSaleEvent | null;
