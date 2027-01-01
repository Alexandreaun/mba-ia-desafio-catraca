import "server-only";
import { cookies } from "next/headers";
import { backendUrl } from "./env";
import { COOKIE_SESSAO } from "./token-sessao";

export type RespostaBackend = {
  status: number;
  corpo: unknown;
};

type Metodo = "GET" | "POST" | "PUT";

export async function backendPost(caminho: string, corpo: unknown): Promise<RespostaBackend> {
  return enviar("POST", caminho, corpo, {});
}

/** Authenticated read: the session token stays on the server and goes as a Bearer header. */
export async function backendGet(caminho: string): Promise<RespostaBackend> {
  return enviar("GET", caminho, undefined, await autorizacao());
}

export async function backendSend(metodo: Exclude<Metodo, "GET">, caminho: string, corpo?: unknown): Promise<RespostaBackend> {
  return enviar(metodo, caminho, corpo, await autorizacao());
}

async function autorizacao(): Promise<Record<string, string>> {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  return token ? { authorization: `Bearer ${token}` } : {};
}

async function enviar(metodo: Metodo, caminho: string, corpo: unknown, cabecalhos: Record<string, string>): Promise<RespostaBackend> {
  const comCorpo = corpo !== undefined;
  const resposta = await fetch(`${backendUrl()}${caminho}`, {
    method: metodo,
    headers: comCorpo ? { ...cabecalhos, "content-type": "application/json" } : cabecalhos,
    body: comCorpo ? JSON.stringify(corpo) : undefined,
    cache: "no-store",
  });
  return { status: resposta.status, corpo: await resposta.json().catch(() => null) };
}
