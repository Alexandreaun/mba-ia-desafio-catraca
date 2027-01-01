import type { ReactNode } from "react";

/** What just happened, or what is still missing. */
export default function Aviso({ children }: { children: ReactNode }) {
  return <div className="rounded-aviso bg-amarelo-claro px-5 py-4 text-[17px]" role="status">{children}</div>;
}
