import type { Metadata } from "next";
import Botao from "@/components/Botao";
import EstadoVazio from "@/components/EstadoVazio";
import LinhaEvento from "@/components/LinhaEvento";
import Titulo from "@/components/Titulo";
import { backendGet } from "@/lib/backend";
import { ehListaEventos, type EventoOrganizador } from "@/lib/evento";

export const metadata: Metadata = { title: "Meus eventos — Catraca" };

async function meusEventos(): Promise<EventoOrganizador[]> {
  const resposta = await backendGet("/api/organizer/events");
  if (resposta.status !== 200 || !ehListaEventos(resposta.corpo)) {
    throw new Error(`Could not list organizer events: status ${resposta.status}. Expected 200 with { events: [...] }`);
  }
  return resposta.corpo.events;
}

/** The organizer's own events, soonest first, with occupancy. */
export default async function MeusEventos() {
  const eventos = await meusEventos();
  return (
    <main className="flex flex-col gap-7 px-pagina pt-10 pb-18">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <Titulo className="text-[40px]">Meus eventos</Titulo>
        <Botao href="/organizador/eventos/novo">Criar evento</Botao>
      </div>
      {eventos.length === 0 ? (
        <EstadoVazio>Você ainda não criou eventos.</EstadoVazio>
      ) : (
        eventos.map((evento) => <LinhaEvento key={evento.id} evento={evento} />)
      )}
    </main>
  );
}
