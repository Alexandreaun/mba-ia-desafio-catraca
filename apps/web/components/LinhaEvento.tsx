import { dataPorExtenso, plural } from "@/lib/formatar";
import { situacaoDo, type EventoOrganizador } from "@/lib/evento";
import BarraOcupacao from "./BarraOcupacao";
import Botao from "./Botao";
import SituacaoEvento from "./SituacaoEvento";

/** Event in the organizer list. Revenue and per-status counts arrive with F06/F07. */
export default function LinhaEvento({ evento }: { evento: EventoOrganizador }) {
  return (
    <article className="flex flex-wrap items-center gap-x-8 gap-y-4.5 border-t border-cinza-350 pt-6">
      <div className="flex min-w-0 flex-[3_1_260px] flex-col items-start gap-1.5">
        <SituacaoEvento situacao={situacaoDo(evento)} compacto />
        <h2 className="m-0 text-[22px] leading-[1.15] font-extrabold">{evento.name}</h2>
        <p className="m-0 text-texto-2">{dataPorExtenso(evento.startsAt)}<br />{evento.venue}</p>
      </div>
      <div className="flex min-w-0 flex-[3_1_240px] flex-col gap-2">
        <strong>{evento.occupiedSeats} de {evento.capacity} vagas ocupadas</strong>
        <BarraOcupacao confirmados={evento.occupiedSeats} pendentes={0} lotacao={evento.capacity} />
        <small className="text-[15px] text-texto-2">{plural(evento.availableSeats, "disponível", "disponíveis")}</small>
      </div>
      <Botao href={`/organizador/eventos/${evento.id}`} variante="contorno" aria-label={`Gerenciar ${evento.name}`}>Gerenciar</Botao>
    </article>
  );
}
