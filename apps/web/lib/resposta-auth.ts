import "server-only";
import { NextResponse } from "next/server";
import { isProduction } from "./env";
import { destinoAposEntrar } from "./redirecionamento";
import { COOKIE_SESSAO, DURACAO_SESSAO_SEGUNDOS, papelDoRole } from "./token-sessao";

type CorpoAuth = { token: string; user: { role: string } };

const FALHA_INESPERADA = "Não foi possível concluir agora. Tente de novo.";

export function corpoAuthValido(corpo: unknown): corpo is CorpoAuth {
  if (typeof corpo !== "object" || corpo === null) return false;
  const { token, user } = corpo as { token?: unknown; user?: { role?: unknown } };
  return typeof token === "string" && typeof user?.role === "string";
}

/** Stores the backend JWT in an httpOnly cookie so browser JS never sees it. */
export function respostaComSessao(corpo: CorpoAuth, voltar: string | null): NextResponse {
  const papel = papelDoRole(corpo.user.role);
  if (!papel) return respostaErro(502, FALHA_INESPERADA);

  const resposta = NextResponse.json({ destino: destinoAposEntrar(papel, voltar) });
  resposta.cookies.set(COOKIE_SESSAO, corpo.token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: DURACAO_SESSAO_SEGUNDOS,
    secure: isProduction(),
  });
  return resposta;
}

export function respostaErro(status: number, erro: string): NextResponse {
  return NextResponse.json({ erro }, { status });
}

export function respostaFalhaInesperada(): NextResponse {
  return respostaErro(502, FALHA_INESPERADA);
}

export async function lerCorpo(request: Request): Promise<Record<string, unknown>> {
  const corpo: unknown = await request.json().catch(() => ({}));
  return typeof corpo === "object" && corpo !== null ? (corpo as Record<string, unknown>) : {};
}

export function texto(valor: unknown): string {
  return typeof valor === "string" ? valor : "";
}
