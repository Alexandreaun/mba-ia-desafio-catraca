import { jwtVerify, type JWTPayload } from "jose";

export type Papel = "participante" | "organizador";

export type Sessao = {
  id: string;
  nome: string;
  papel: Papel;
};

export const COOKIE_SESSAO = "catraca_session";
export const DURACAO_SESSAO_SEGUNDOS = 60 * 60 * 24 * 7;

const PAPEL_POR_ROLE: Record<string, Papel> = {
  PARTICIPANT: "participante",
  ORGANIZER: "organizador",
};

export function papelDoRole(role: unknown): Papel | null {
  return typeof role === "string" ? (PAPEL_POR_ROLE[role] ?? null) : null;
}

/** Verifies the backend-issued JWT with the shared secret; null when invalid or expired. */
export async function verificarTokenSessao(token: string, segredo: string): Promise<Sessao | null> {
  const payload = await payloadValido(token, segredo);
  if (!payload) return null;
  return sessaoDoPayload(payload);
}

async function payloadValido(token: string, segredo: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(segredo), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

function sessaoDoPayload(payload: JWTPayload): Sessao | null {
  const papel = papelDoRole(payload["role"]);
  const nome = payload["name"];
  if (!papel || typeof payload.sub !== "string" || typeof nome !== "string") return null;
  return { id: payload.sub, nome, papel };
}
