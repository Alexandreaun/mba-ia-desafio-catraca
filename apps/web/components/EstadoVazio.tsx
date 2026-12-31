import type { ReactNode } from "react";

type EstadoVazioProps = { children: ReactNode; acao?: ReactNode };

/** List with no items. `acao` is optional. */
export default function EstadoVazio({ children, acao }: EstadoVazioProps) {
  return (
    <div className="rounded-midia bg-cinza-50 px-6 py-9 text-lg font-semibold">
      {acao ? <p className="m-0 mb-3.5">{children}</p> : children}
      {acao}
    </div>
  );
}
