import type { ReactNode } from "react";
import IlustracaoEntrada from "./IlustracaoEntrada";
import Titulo from "./Titulo";

type LayoutContaProps = { titulo: string; children: ReactNode };

/** Illustration on one side, form on the other. */
export default function LayoutConta({ titulo, children }: LayoutContaProps) {
  return (
    <main className="flex min-h-[calc(100vh-76px)] flex-wrap">
      <div className="relative min-h-60 min-w-0 flex-[1_1_400px] overflow-hidden bg-tomate">
        <IlustracaoEntrada />
      </div>
      <div className="min-w-0 flex-[1_1_440px] px-[clamp(20px,6vw,88px)] pt-12 pb-16 *:max-w-[440px]">
        <Titulo className="mb-5 text-[38px]">{titulo}</Titulo>
        {children}
      </div>
    </main>
  );
}
