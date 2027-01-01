export type SituacaoEvento = "rascunho" | "publicado" | "cancelado";

/** Organizer event as the backend returns it (`event` object of /api/organizer/events). */
export type EventoOrganizador = {
  id: string;
  name: string;
  startsAt: string;
  venue: string;
  capacity: number;
  priceCents: number;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";
  occupiedSeats: number;
  availableSeats: number;
};

export type IngressosDoEvento = { confirmed: number; pending: number };

export type DetalheEvento = { event: EventoOrganizador; tickets: IngressosDoEvento };

const SITUACAO: Record<EventoOrganizador["status"], SituacaoEvento> = {
  DRAFT: "rascunho",
  PUBLISHED: "publicado",
  CANCELLED: "cancelado",
};

export function situacaoDo(evento: EventoOrganizador): SituacaoEvento {
  return SITUACAO[evento.status];
}

export function ehDetalheEvento(corpo: unknown): corpo is DetalheEvento {
  if (typeof corpo !== "object" || corpo === null) return false;
  const { event, tickets } = corpo as Partial<DetalheEvento>;
  return typeof event?.id === "string" && typeof tickets?.confirmed === "number";
}

export function ehListaEventos(corpo: unknown): corpo is { events: EventoOrganizador[] } {
  return typeof corpo === "object" && corpo !== null && Array.isArray((corpo as { events?: unknown }).events);
}
