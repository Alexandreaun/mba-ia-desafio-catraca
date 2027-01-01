import type { EventOutput, EventTargetInput } from "./event.dto";

export type CancelEventInput = EventTargetInput;

export type CancelEventOutput = { event: EventOutput; cancelledTickets: number; refundedTickets: number };
