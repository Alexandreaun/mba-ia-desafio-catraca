import "server-only";
import { cookies } from "next/headers";
import { authJwtSecret } from "./env";
import { COOKIE_SESSAO, verificarTokenSessao, type Sessao } from "./token-sessao";

export async function getSession(): Promise<Sessao | null> {
  const token = (await cookies()).get(COOKIE_SESSAO)?.value;
  if (!token) return null;
  return verificarTokenSessao(token, authJwtSecret());
}
