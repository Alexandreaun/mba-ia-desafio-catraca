import Botao from "./Botao";

type ConfirmarCancelamentoProps = {
  confirmados: number;
  pendentes: number;
  onConfirmar: () => Promise<void>;
  hrefManter: string;
};

/** Confirmation before cancelling a published event; cancelling cannot be undone. */
export default function ConfirmarCancelamento({ confirmados, pendentes, onConfirmar, hrefManter }: ConfirmarCancelamentoProps) {
  return (
    <section className="flex flex-col gap-3.5 rounded-painel bg-tinta p-7 text-branco [&_:focus-visible]:outline-amarelo" aria-label="Confirmar cancelamento">
      <h2 className="m-0 text-[26px] leading-[1.1] font-extrabold">Cancelar este evento?</h2>
      <p className="m-0 max-w-[68ch]">
        Não dá para desfazer. O evento sai da vitrine e da API de parceiros, para de vender e não pode mais ser editado
        nem republicado. Em até 10 segundos, os ingressos confirmados ({confirmados}) passam a estornados e os pendentes ({pendentes}) a cancelados.
      </p>
      <form action={onConfirmar} className="m-0 flex flex-wrap gap-2.5">
        <Botao type="submit">Cancelar evento</Botao>
        <Botao href={hrefManter} variante="claro">Manter evento</Botao>
      </form>
    </section>
  );
}
