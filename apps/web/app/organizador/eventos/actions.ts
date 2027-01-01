"use server";

import { redirect } from "next/navigation";
import { backendSend } from "@/lib/backend";
import { codigoDeErro, falhaDoBackend, type FalhaEvento } from "@/lib/erros-evento";
import { camposParaIso } from "@/lib/fuso";
import { lerPreco } from "@/lib/preco";
import { validarEvento, type CamposEvento } from "@/lib/validacao-evento";

export type EstadoFormulario = FalhaEvento | null;

const CAMPOS: readonly (keyof CamposEvento)[] = ["nome", "data", "hora", "local", "lotacao", "preco"];
const BASE = "/api/organizer/events";

export async function criarEvento(_estado: EstadoFormulario, dados: FormData): Promise<EstadoFormulario> {
  const campos = lerCampos(dados);
  const erros = validarEvento(campos, 0);
  if (Object.keys(erros).length) return { erros };
  const resposta = await backendSend("POST", BASE, corpoDoEvento(campos));
  if (resposta.status !== 201) return falhaDoBackend(resposta.corpo);
  redirect(`/organizador/eventos/${idDoEvento(resposta.corpo)}?aviso=rascunho`);
}

export async function salvarEvento(id: string, _estado: EstadoFormulario, dados: FormData): Promise<EstadoFormulario> {
  const campos = lerCampos(dados);
  // Capacity versus occupied seats is checked by the backend under the event lock.
  const erros = validarEvento(campos, 0);
  if (Object.keys(erros).length) return { erros };
  const resposta = await backendSend("PUT", `${BASE}/${encodeURIComponent(id)}`, corpoDoEvento(campos));
  if (resposta.status === 404) redirect(`/organizador/eventos/${encodeURIComponent(id)}`);
  if (resposta.status !== 200) return falhaDoBackend(resposta.corpo);
  redirect(`/organizador/eventos/${encodeURIComponent(id)}?aviso=salvo`);
}

export async function publicarEvento(id: string): Promise<void> {
  await transicao(id, "publish", "publicado");
}

export async function cancelarEvento(id: string): Promise<void> {
  await transicao(id, "cancel", "cancelado");
}

async function transicao(id: string, acao: "publish" | "cancel", aviso: string): Promise<never> {
  const destino = `/organizador/eventos/${encodeURIComponent(id)}`;
  const resposta = await backendSend("POST", `${destino.replace("/organizador/eventos", BASE)}/${acao}`);
  if (resposta.status === 200) redirect(`${destino}?aviso=${aviso}`);
  redirect(`${destino}?erro=${encodeURIComponent(codigoDeErro(resposta.corpo) || "falha")}`);
}

function lerCampos(dados: FormData): CamposEvento {
  const valor = (campo: keyof CamposEvento): string => {
    const bruto = dados.get(campo);
    return typeof bruto === "string" ? bruto : "";
  };
  return Object.fromEntries(CAMPOS.map((campo) => [campo, valor(campo)])) as CamposEvento;
}

function corpoDoEvento(campos: CamposEvento) {
  return {
    name: campos.nome.trim(),
    startsAt: camposParaIso(campos.data, campos.hora),
    venue: campos.local.trim(),
    capacity: Number(campos.lotacao),
    priceCents: lerPreco(campos.preco),
  };
}

function idDoEvento(corpo: unknown): string {
  const evento = (corpo as { event?: { id?: unknown } } | null)?.event;
  if (typeof evento?.id !== "string") throw new Error(`Backend created an event without id: ${JSON.stringify(corpo)}. Expected { event: { id } }`);
  return encodeURIComponent(evento.id);
}
