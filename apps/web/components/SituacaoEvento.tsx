import type { SituacaoEvento as Situacao } from "@/lib/evento";

const ROTULOS: Record<Situacao, string> = { rascunho: "Rascunho", publicado: "Publicado", cancelado: "Cancelado" };

const CORES: Record<Situacao, string> = {
  rascunho: "bg-amarelo-claro text-tinta",
  publicado: "bg-status-confirmado text-branco",
  cancelado: "bg-status-cancelado text-tinta",
};

type SituacaoEventoProps = { situacao: Situacao; compacto?: boolean };

/** Event status badge, shown only to the organizer. */
export default function SituacaoEvento({ situacao, compacto = false }: SituacaoEventoProps) {
  const tamanho = compacto ? "px-2.5 py-[3px] text-sm" : "px-3 py-1 text-[15px]";
  return <span className={`inline-flex items-center gap-1.5 rounded-selo leading-normal font-bold ${tamanho} ${CORES[situacao]}`}>{ROTULOS[situacao]}</span>;
}
