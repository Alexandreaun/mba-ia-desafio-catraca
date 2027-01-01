import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Aviso from "@/components/Aviso";
import Botao from "@/components/Botao";
import CabecalhoGestao from "@/components/CabecalhoGestao";
import ConfirmarCancelamento from "@/components/ConfirmarCancelamento";
import FormularioEvento from "@/components/FormularioEvento";
import OcupacaoEvento from "@/components/OcupacaoEvento";
import { backendGet } from "@/lib/backend";
import { AVISOS_DE_ERRO } from "@/lib/erros-evento";
import { ehDetalheEvento, situacaoDo, type DetalheEvento, type SituacaoEvento } from "@/lib/evento";
import { isoParaCampos } from "@/lib/fuso";
import { precoParaCampo } from "@/lib/preco";
import { cancelarEvento, publicarEvento, salvarEvento } from "../actions";

export const metadata: Metadata = { title: "Gestão do evento — Catraca" };

type Modo = "ver" | "editar" | "cancelar";

const AVISOS: Record<string, string> = {
  rascunho: "Rascunho salvo. O evento só aparece na vitrine depois de publicado.",
  publicado: "Evento publicado. Ele já aparece na vitrine.",
  salvo: "Alterações salvas.",
  cancelado: "Evento cancelado. Os ingressos são atualizados em até 10 segundos.",
};

const CANCELADO_SEM_AVISO = "Evento cancelado. Os ingressos confirmados foram estornados e os pendentes, cancelados.";
const CANCELADO_NAO_EDITA = AVISOS_DE_ERRO["event_cancelled"] ?? "";

async function detalhe(id: string): Promise<DetalheEvento> {
  const resposta = await backendGet(`/api/organizer/events/${encodeURIComponent(id)}`);
  // Missing and foreign events answer 404 alike: both show "Evento não encontrado".
  if (resposta.status === 404) notFound();
  if (resposta.status !== 200 || !ehDetalheEvento(resposta.corpo)) {
    throw new Error(`Could not load event "${id}": status ${resposta.status}. Expected 200 with { event, tickets }`);
  }
  return resposta.corpo;
}

function modoDe(busca: Record<string, string | string[] | undefined>, situacao: SituacaoEvento): Modo {
  if (situacao === "cancelado") return "ver";
  if (busca["editar"] === "1") return "editar";
  if (busca["cancelar"] === "1" && situacao === "publicado") return "cancelar";
  return "ver";
}

function avisoDe(busca: Record<string, string | string[] | undefined>, situacao: SituacaoEvento): string {
  const erro = typeof busca["erro"] === "string" ? busca["erro"] : "";
  if (erro) return AVISOS_DE_ERRO[erro] ?? "Não foi possível concluir. Tente de novo.";
  const aviso = typeof busca["aviso"] === "string" ? AVISOS[busca["aviso"]] : undefined;
  if (aviso) return aviso;
  if (situacao !== "cancelado") return "";
  return busca["editar"] === "1" ? CANCELADO_NAO_EDITA : CANCELADO_SEM_AVISO;
}

/** Management page: header, actions by status, last-action notice, edit form, cancel confirmation and occupancy. */
export default async function GestaoEvento({ params, searchParams }: PageProps<"/organizador/eventos/[id]">) {
  const { id } = await params;
  const busca = await searchParams;
  const { event: evento, tickets } = await detalhe(id);
  const situacao = situacaoDo(evento);
  const modo = modoDe(busca, situacao);
  const aviso = avisoDe(busca, situacao);
  const base = `/organizador/eventos/${evento.id}`;

  return (
    <main className="flex flex-col gap-7 px-pagina pt-7 pb-18">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <Botao href="/organizador/eventos" variante="link">Meus eventos</Botao>
      </div>
      <CabecalhoGestao evento={evento}>{modo !== "editar" && <Acoes situacao={situacao} modo={modo} base={base} id={evento.id} />}</CabecalhoGestao>
      {aviso && <Aviso>{aviso}</Aviso>}
      {modo === "cancelar" && (
        <ConfirmarCancelamento confirmados={tickets.confirmed} pendentes={tickets.pending} onConfirmar={cancelarEvento.bind(null, evento.id)} hrefManter={base} />
      )}
      {modo === "editar" ? (
        <FormularioEvento
          acao={salvarEvento.bind(null, evento.id)}
          hrefDescartar={base}
          edicao={{
            id: evento.id,
            ocupadas: evento.occupiedSeats,
            publicado: situacao === "publicado",
            campos: { ...isoParaCampos(evento.startsAt), nome: evento.name, local: evento.venue, lotacao: String(evento.capacity), preco: precoParaCampo(evento.priceCents) },
          }}
        />
      ) : (
        <OcupacaoEvento evento={evento} ingressos={tickets} />
      )}
    </main>
  );
}

type AcoesProps = { situacao: SituacaoEvento; modo: Modo; base: string; id: string };

/** Draft: Publish and Edit. Published: Edit and Cancel. Cancelled: nothing. */
function Acoes({ situacao, modo, base, id }: AcoesProps) {
  if (situacao === "cancelado") return null;
  const editar = <Botao href={`${base}?editar=1`} variante="contorno">Editar</Botao>;
  if (situacao === "rascunho") {
    return (
      <>
        <form action={publicarEvento.bind(null, id)} className="m-0">
          <Botao type="submit">Publicar</Botao>
        </form>
        {editar}
      </>
    );
  }
  return (
    <>
      {editar}
      {modo !== "cancelar" && <Botao href={`${base}?cancelar=1`} variante="perigo">Cancelar evento</Botao>}
    </>
  );
}
