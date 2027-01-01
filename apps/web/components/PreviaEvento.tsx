import { dataPorExtenso, reais } from "@/lib/formatar";
import Cartaz from "./Cartaz";

export type Previa = { id: string; nome: string; local: string; inicio: string; precoCentavos: number | null };

/** How the event will look in the storefront. Accepts fields still empty. */
export default function PreviaEvento({ evento }: { evento: Previa }) {
  const preco = evento.precoCentavos ?? 0;
  return (
    <aside className="flex min-w-0 flex-[2_1_300px] flex-col gap-3.5" aria-label="Prévia na vitrine">
      <h2 className="m-0 text-xl font-extrabold">Na vitrine</h2>
      <Cartaz eventoId={evento.id} inicio={evento.inicio} />
      <div>
        <h3 className="m-0 text-[23px] leading-[1.15] font-extrabold wrap-anywhere">{evento.nome || "Nome do evento"}</h3>
        <p className="m-0 text-texto-2">{dataPorExtenso(evento.inicio)}<br />{evento.local || "Local"}</p>
      </div>
      <strong className="border-t-2 border-dashed border-cinza-400 pt-3 text-[21px] font-extrabold">{preco > 0 ? reais(preco) : "Preço"}</strong>
      <small className="text-[15px] text-texto-2">O cartaz é montado com a data do evento.</small>
    </aside>
  );
}
