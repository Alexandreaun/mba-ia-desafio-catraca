import type { PageInput } from "@/domain/_shared/pagination";
import type { Actor } from "@/domain/access/actor.vo";
import type { EventOutput } from "./event.dto";

export type ListOrganizerEventsInput = { actor: Actor | undefined; page?: PageInput };

export type ListOrganizerEventsOutput = { events: EventOutput[] };
