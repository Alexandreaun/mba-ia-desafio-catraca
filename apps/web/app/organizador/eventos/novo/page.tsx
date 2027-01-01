import type { Metadata } from "next";
import FormularioEvento from "@/components/FormularioEvento";
import { criarEvento } from "../actions";

export const metadata: Metadata = { title: "Criar evento — Catraca" };

export default function NovoEvento() {
  return (
    <main className="flex flex-col gap-7 px-pagina pt-10 pb-18">
      <FormularioEvento acao={criarEvento} hrefDescartar="/organizador/eventos" />
    </main>
  );
}
