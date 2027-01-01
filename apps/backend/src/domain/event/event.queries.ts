import type { EventStatusValue } from "./event-status.vo";

/** Event as the organizer sees it, with seats derived from its tickets. */
export type OrganizerEventItem = {
  id: string;
  name: string;
  startsAt: string;
  venue: string;
  capacity: number;
  priceCents: number;
  status: EventStatusValue;
  occupiedSeats: number;
  availableSeats: number;
};

export type OrganizerEventDetail = {
  organizerId: string;
  event: OrganizerEventItem;
  tickets: { confirmed: number; pending: number };
};

/** Event still on sale, consumed by the storefront (F02), purchase (F04) and partner API (F05). */
export type OnSaleEvent = {
  id: string;
  name: string;
  startsAt: string;
  venue: string;
  priceCents: number;
  capacity: number;
  availableSeats: number;
};

export interface EventQueries {
  listByOrganizer(organizerId: string): Promise<OrganizerEventItem[]>;
  detailById(id: string): Promise<OrganizerEventDetail | null>;
  listOnSale(): Promise<OnSaleEvent[]>;
  findOnSaleById(id: string): Promise<OnSaleEvent | null>;
}
