import type { CSSProperties } from "react";

type BarraOcupacaoProps = { confirmados: number; pendentes: number; lotacao: number };

/** Confirmed and pending seats over capacity; each segment grows with its count. */
export default function BarraOcupacao({ confirmados, pendentes, lotacao }: BarraOcupacaoProps) {
  const livres = Math.max(lotacao - confirmados - pendentes, 0);
  return (
    <div className="flex h-3.5 gap-0.5 overflow-hidden rounded-barra bg-cinza-200" role="img" aria-label={`${confirmados + pendentes} de ${lotacao} vagas ocupadas`}>
      <i className="bg-status-confirmado" style={segmento(confirmados)} />
      <i className="bg-pendente-grafico" style={segmento(pendentes)} />
      <i style={segmento(livres)} />
    </div>
  );
}

function segmento(n: number): CSSProperties {
  return { flex: `${n} 1 0` };
}
