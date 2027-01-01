import "server-only";
import { backendUrl } from "./env";

export type RespostaBackend = {
  status: number;
  corpo: unknown;
};

export async function backendPost(caminho: string, corpo: unknown): Promise<RespostaBackend> {
  const resposta = await fetch(`${backendUrl()}${caminho}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(corpo),
    cache: "no-store",
  });
  return { status: resposta.status, corpo: await resposta.json().catch(() => null) };
}
