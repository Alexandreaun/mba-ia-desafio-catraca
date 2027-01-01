import type { ReactNode } from "react";
import Botao from "./Botao";
import IlustracaoAcessoNegado from "./IlustracaoAcessoNegado";
import Titulo from "./Titulo";

type MensagemAcessoProps = {
  titulo: string;
  children: ReactNode;
  acao: string;
  href: string;
};

/** No-permission or missing page, with a way back. */
export default function MensagemAcesso({ titulo, children, acao, href }: MensagemAcessoProps) {
  return (
    <main className="px-pagina pt-18 pb-24">
      <div className="flex flex-wrap items-center gap-x-16 gap-y-9">
        <IlustracaoAcessoNegado />
        <div className="flex min-w-0 flex-[1_1_340px] flex-col items-start gap-3.5">
          <Titulo className="text-[42px]">{titulo}</Titulo>
          <p className="m-0 text-lg">{children}</p>
          <Botao href={href} variante="escuro">{acao}</Botao>
        </div>
      </div>
    </main>
  );
}
