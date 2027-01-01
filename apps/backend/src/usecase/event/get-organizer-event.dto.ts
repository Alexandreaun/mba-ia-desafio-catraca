import type { EventOutput, EventTargetInput } from "./event.dto";

export type GetOrganizerEventInput = EventTargetInput;

/** Ticket counts feed the cancellation confirmation ("confirmados (2) … pendentes (1)"). */
export type GetOrganizerEventOutput = { event: EventOutput; tickets: { confirmed: number; pending: number } };
