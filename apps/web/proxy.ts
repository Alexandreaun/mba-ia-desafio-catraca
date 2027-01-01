import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESSAO, verificarTokenSessao } from "@/lib/token-sessao";

/** Optimistic gate: no valid session means the login page. Role is checked in organizador/layout.tsx. */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get(COOKIE_SESSAO)?.value;
  const segredo = process.env["AUTH_JWT_SECRET"] ?? "";
  const sessao = token ? await verificarTokenSessao(token, segredo) : null;
  if (sessao) return NextResponse.next();
  return NextResponse.redirect(new URL("/entrar", request.url));
}

export const config = {
  matcher: ["/organizador/:path*"],
};
