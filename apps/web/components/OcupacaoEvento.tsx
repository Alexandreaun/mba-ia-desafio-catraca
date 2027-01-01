import { plural } from "@/lib/formatar";
import type { EventoOrganizador, IngressosDoEvento } from "@/lib/evento";
import BarraOcupacao from "./BarraOcupacao";

type OcupacaoEventoProps = { evento: EventoOrganizador; ingressos: IngressosDoEvento };

/** Occupancy on the management page; the six-number panel arrives with F07. */
export default function OcupacaoEvento({ evento, ingressos }: OcupacaoEventoProps) {
  return (
    <section className="flex flex-col gap-2 rounded-painel bg-cinza-50 p-6" aria-label="Ocupação do evento">
      <h2 className="m-0 text-[28px] leading-[1.1] font-extrabold [font-variation-settings:'wdth'_110]">Ocupação</h2>
      <strong>{evento.occupiedSeats} de {evento.capacity} vagas ocupadas</strong>
      <BarraOcupacao confirmados={ingressos.confirmed} pendentes={ingressos.pending} lotacao={evento.capacity} />
      <small className="text-[15px] text-texto-2">{plural(evento.availableSeats, "vaga disponível", "vagas disponíveis")}</small>
    </section>
  );
}
