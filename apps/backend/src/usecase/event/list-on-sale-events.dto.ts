import type { PageInput } from "@/domain/_shared/pagination";
import type { OnSaleEvent } from "@/domain/event/event.queries";

export type ListOnSaleEventsInput = { page?: PageInput };

export type ListOnSaleEventsOutput = OnSaleEvent[];
