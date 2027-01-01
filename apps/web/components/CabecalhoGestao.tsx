import type { ReactNode } from "react";
import { dataPorExtenso, plural, reais } from "@/lib/formatar";
import { situacaoDo, type EventoOrganizador } from "@/lib/evento";
import SituacaoEvento from "./SituacaoEvento";
import Titulo from "./Titulo";

type CabecalhoGestaoProps = { evento: EventoOrganizador; children?: ReactNode };

/** Name, details and actions of the event on the management page. Buttons go in `children`. */
export default function CabecalhoGestao({ evento, children }: CabecalhoGestaoProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col items-start gap-2.5">
        <SituacaoEvento situacao={situacaoDo(evento)} />
        <Titulo className="text-[40px]">{evento.name}</Titulo>
        <p className="m-0">
          {dataPorExtenso(evento.startsAt)} · {evento.venue}<br />
          Lotação de {plural(evento.capacity, "vaga")} · {reais(evento.priceCents)} por ingresso
        </p>
      </div>
      {children && <div className="flex flex-wrap gap-2.5 self-end">{children}</div>}
    </div>
  );
}
