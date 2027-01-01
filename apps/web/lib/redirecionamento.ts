import type { Papel } from "./token-sessao";

const AREA_ORGANIZADOR = "/organizador/eventos";
const VITRINE = "/";

/** Only same-origin paths are honored, so `voltar` cannot become an open redirect. */
export function caminhoInterno(voltar: string | null | undefined): string | null {
  if (!voltar || !voltar.startsWith("/") || voltar.startsWith("//") || voltar.startsWith("/\\")) return null;
  return voltar;
}

export function destinoAposEntrar(papel: Papel, voltar: string | null | undefined): string {
  if (papel === "organizador") return AREA_ORGANIZADOR;
  return caminhoInterno(voltar) ?? VITRINE;
}
