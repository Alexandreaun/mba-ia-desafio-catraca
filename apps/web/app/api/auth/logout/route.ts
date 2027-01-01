import { NextResponse } from "next/server";
import { COOKIE_SESSAO } from "@/lib/token-sessao";

export function POST(request: Request): Response {
  // 303 turns the form POST into a GET of the showcase.
  const resposta = NextResponse.redirect(new URL("/", request.url), 303);
  resposta.cookies.delete(COOKIE_SESSAO);
  return resposta;
}
