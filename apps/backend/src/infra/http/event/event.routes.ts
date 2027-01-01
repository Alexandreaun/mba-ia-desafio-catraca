import type { HttpRoute } from "@/infra/http/types";
import type { CancelEventHandler } from "./cancel-event.handler";
import type { CreateEventHandler } from "./create-event.handler";
import type { GetOrganizerEventHandler } from "./get-organizer-event.handler";
import type { ListOrganizerEventsHandler } from "./list-organizer-events.handler";
import type { PublishEventHandler } from "./publish-event.handler";
import type { UpdateEventHandler } from "./update-event.handler";

export type EventHttpDeps = {
  listOrganizerEventsHandler: ListOrganizerEventsHandler;
  createEventHandler: CreateEventHandler;
  getOrganizerEventHandler: GetOrganizerEventHandler;
  updateEventHandler: UpdateEventHandler;
  publishEventHandler: PublishEventHandler;
  cancelEventHandler: CancelEventHandler;
};

const BASE = "/api/organizer/events";

export const eventRoutes = (deps: EventHttpDeps): HttpRoute[] => [
  { method: "GET", path: BASE, handler: deps.listOrganizerEventsHandler },
  { method: "POST", path: BASE, handler: deps.createEventHandler },
  { method: "GET", path: `${BASE}/:eventId`, handler: deps.getOrganizerEventHandler },
  { method: "PUT", path: `${BASE}/:eventId`, handler: deps.updateEventHandler },
  { method: "POST", path: `${BASE}/:eventId/publish`, handler: deps.publishEventHandler },
  { method: "POST", path: `${BASE}/:eventId/cancel`, handler: deps.cancelEventHandler },
];
