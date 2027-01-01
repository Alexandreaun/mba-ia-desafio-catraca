"use client";

import { useActionState, useState, type ChangeEvent, type FormEvent } from "react";
import type { EstadoFormulario } from "@/app/organizador/eventos/actions";
import { camposParaIso } from "@/lib/fuso";
import { lerPreco } from "@/lib/preco";
import { CAMPOS_VAZIOS, validarEvento, type CamposEvento, type ErrosEvento } from "@/lib/validacao-evento";
import Botao from "./Botao";
import CampoTexto from "./CampoTexto";
import PreviaEvento from "./PreviaEvento";
import Titulo from "./Titulo";

type AcaoFormulario = (estado: EstadoFormulario, dados: FormData) => Promise<EstadoFormulario>;

type FormularioEventoProps = {
  acao: AcaoFormulario;
  hrefDescartar: string;
  /** Present when editing: fills the form and enforces occupied seats. */
  edicao?: { id: string; campos: CamposEvento; ocupadas: number; publicado: boolean };
};

const CORRIGIR = "Corrija os campos marcados para salvar.";

/** Creates or edits an event, with the storefront preview beside it. */
export default function FormularioEvento({ acao, hrefDescartar, edicao }: FormularioEventoProps) {
  const [estado, enviar, enviando] = useActionState(acao, null);
  const [campos, setCampos] = useState<CamposEvento>(edicao?.campos ?? CAMPOS_VAZIOS);
  const [errosLocais, setErrosLocais] = useState<ErrosEvento>({});
  const ocupadas = edicao?.ocupadas ?? 0;
  const erros = Object.keys(errosLocais).length || enviando ? errosLocais : (estado?.erros ?? {});
  const geral = Object.keys(erros).length ? CORRIGIR : enviando ? "" : (estado?.geral ?? "");

  function mudar(e: ChangeEvent<HTMLInputElement>): void {
    const { name, value } = e.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
    setErrosLocais((atuais) => semCampo(atuais, name as keyof CamposEvento));
  }

  function validar(e: FormEvent<HTMLFormElement>): void {
    const achados = validarEvento(campos, ocupadas);
    setErrosLocais(achados);
    if (Object.keys(achados).length) e.preventDefault();
  }

  const campo = (name: keyof CamposEvento, rotulo: string, extra: Record<string, string | number> = {}) => (
    <CampoTexto name={name} rotulo={rotulo} value={campos[name]} onChange={mudar} erro={erros[name]} required {...extra} />
  );

  return (
    <div className="flex flex-wrap items-start gap-x-14 gap-y-9">
      <form action={enviar} onSubmit={validar} noValidate className="flex min-w-0 flex-[3_1_400px] flex-col gap-4.5">
        {edicao ? <h2 className="m-0 text-[26px] leading-[1.1] font-extrabold">Editar evento</h2> : <Titulo className="text-[40px]">Criar evento</Titulo>}
        {campo("nome", "Nome")}
        {campo("data", "Data de início", { type: "date", dica: "Precisa estar no futuro." })}
        {campo("hora", "Hora de início", { type: "time" })}
        {campo("local", "Local")}
        {campo("lotacao", "Lotação", { type: "number", min: ocupadas || 1, step: 1, dica: ocupadas ? `Mínimo de ${ocupadas}, as vagas já ocupadas.` : "Número inteiro, no mínimo 1." })}
        {campo("preco", "Preço (R$)", { inputMode: "decimal", dica: edicao?.publicado ? "O novo preço vale só para as próximas compras." : "Maior que zero." })}
        {geral && <div className="font-bold text-tomate-texto" role="alert">{geral}</div>}
        <div className="flex flex-wrap gap-2.5">
          <Botao type="submit" disabled={enviando}>{edicao ? "Salvar alterações" : "Salvar rascunho"}</Botao>
          <Botao href={hrefDescartar} variante="contorno">Descartar</Botao>
        </div>
      </form>
      <PreviaEvento
        evento={{
          id: edicao?.id ?? "novo",
          nome: campos.nome,
          local: campos.local,
          inicio: campos.data ? camposParaIso(campos.data, campos.hora || "00:00") : "",
          precoCentavos: lerPreco(campos.preco),
        }}
      />
    </div>
  );
}

function semCampo(erros: ErrosEvento, campo: keyof CamposEvento): ErrosEvento {
  const copia = { ...erros };
  delete copia[campo];
  return copia;
}
