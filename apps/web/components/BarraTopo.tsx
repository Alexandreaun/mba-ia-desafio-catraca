import type { Papel, Sessao } from "@/lib/token-sessao";
import Botao from "./Botao";
import LinkNavegacao from "./LinkNavegacao";
import Logo from "./Logo";

type BarraTopoProps = { usuario: Sessao | null };

type Item = [nome: string, href: string];

const ITENS: Record<Papel | "visitante", Item[]> = {
  visitante: [["Eventos", "/"]],
  participante: [["Eventos", "/"], ["Meus ingressos", "/meus-ingressos"]],
  organizador: [["Meus eventos", "/organizador/eventos"], ["Criar evento", "/organizador/eventos/novo"], ["Vitrine", "/"]],
};

const CLARO = "bg-branco text-tinta";
const ESCURO = "bg-tinta text-branco [&_:focus-visible]:outline-amarelo";

/** Site top bar for visitor, participant and organizer. */
export default function BarraTopo({ usuario }: BarraTopoProps) {
  const papel = usuario?.papel ?? "visitante";
  const organizador = papel === "organizador";

  return (
    <header className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-pagina py-3.5 ${organizador ? ESCURO : CLARO}`}>
      <Logo href={organizador ? "/organizador/eventos" : "/"} fundoEscuro={organizador} />
      <nav aria-label="Principal" className="flex flex-wrap items-center gap-x-6">
        {ITENS[papel].map(([nome, href]) => <LinkNavegacao key={href} href={href}>{nome}</LinkNavegacao>)}
        {usuario ? <Conta nome={usuario.nome} /> : <Botao href="/entrar" variante="escuro">Entrar</Botao>}
      </nav>
    </header>
  );
}

function Conta({ nome }: { nome: string }) {
  return (
    <>
      <span className="flex items-center gap-2 font-bold">
        <b aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-amarelo text-tinta">{nome[0]}</b>
        {nome}
      </span>
      <form method="post" action="/api/auth/logout" className="m-0">
        <Botao type="submit" variante="sair">Sair</Botao>
      </form>
    </>
  );
}
