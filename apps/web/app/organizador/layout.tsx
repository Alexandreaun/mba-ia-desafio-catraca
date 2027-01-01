import { redirect } from "next/navigation";
import MensagemAcesso from "@/components/MensagemAcesso";
import { getSession } from "@/lib/session";

/** Server-side role gate: proxy.ts already sent visitors to /entrar. */
export default async function OrganizadorLayout({ children }: LayoutProps<"/organizador">) {
  const sessao = await getSession();
  if (!sessao) redirect("/entrar");
  if (sessao.papel === "organizador") return children;
  return (
    <MensagemAcesso titulo="Área do organizador" acao="Ver eventos" href="/">
      Esta página é só para contas de organizador.
    </MensagemAcesso>
  );
}
