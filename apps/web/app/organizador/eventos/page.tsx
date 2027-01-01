import type { Metadata } from "next";
import Botao from "@/components/Botao";
import EstadoVazio from "@/components/EstadoVazio";
import Titulo from "@/components/Titulo";

export const metadata: Metadata = { title: "Meus eventos — Catraca" };

/** Empty "Meus eventos" shell; F03 replaces it with the organizer's events. */
export default function MeusEventos() {
  return (
    <main className="flex flex-col gap-7 px-pagina pt-10 pb-18">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <Titulo className="text-[40px]">Meus eventos</Titulo>
        <Botao href="/organizador/eventos/novo">Criar evento</Botao>
      </div>
      <EstadoVazio>Você ainda não criou eventos.</EstadoVazio>
    </main>
  );
}
