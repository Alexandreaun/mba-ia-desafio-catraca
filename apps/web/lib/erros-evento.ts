import { MENSAGENS, type ErrosEvento } from "./validacao-evento";

export type FalhaEvento = { erros: ErrosEvento; geral?: string };

const POR_CAMPO: Record<string, ErrosEvento> = {
  event_in_past: { data: MENSAGENS.passado },
  capacity_below_occupied: { lotacao: MENSAGENS.abaixoOcupadas },
};

/** Messages for backend error codes; the PRD wording wins over the design where they differ. */
export const AVISOS_DE_ERRO: Record<string, string> = {
  event_cancelled: "Evento cancelado não pode ser alterado",
  event_already_cancelled: "Evento já está cancelado",
  event_in_past: MENSAGENS.passado,
  event_not_published: "Só um evento publicado pode ser cancelado.",
  event_already_published: "O evento já está publicado.",
};

const FALHA_INESPERADA = "Não foi possível salvar agora. Tente de novo.";

export function codigoDeErro(corpo: unknown): string {
  if (typeof corpo !== "object" || corpo === null) return "";
  const { error } = corpo as { error?: unknown };
  return typeof error === "string" ? error : "";
}

/** Maps a failed save to field errors, or to a form-level message. */
export function falhaDoBackend(corpo: unknown): FalhaEvento {
  const codigo = codigoDeErro(corpo);
  const erros = POR_CAMPO[codigo];
  if (erros) return { erros };
  return { erros: {}, geral: AVISOS_DE_ERRO[codigo] ?? FALHA_INESPERADA };
}
