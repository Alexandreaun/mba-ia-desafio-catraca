import type { EventFormInput, EventOutput } from "./event.dto";

export type UpdateEventInput = EventFormInput & { eventId: string };

export type UpdateEventOutput = { event: EventOutput };
