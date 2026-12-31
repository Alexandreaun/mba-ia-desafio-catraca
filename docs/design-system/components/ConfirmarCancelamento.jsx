import Botao from './Botao';

/** Confirmação antes de cancelar um evento publicado. Não dá para desfazer (R11). */
export default function ConfirmarCancelamento({ confirmados, pendentes, onConfirmar, onManter }) {
  return (
    <section className="ct-confirmar ct-escuro" aria-label="Confirmar cancelamento">
      <h2>Cancelar este evento?</h2>
      <p>
        Não dá para desfazer. O evento sai da vitrine e da API de parceiros, para de vender e não pode mais ser editado
        nem republicado. Em até 10 segundos, os ingressos confirmados ({confirmados}) passam a estornados e os pendentes ({pendentes}) a cancelados.
      </p>
      <div>
        <Botao onClick={onConfirmar}>Cancelar evento</Botao>
        <Botao variante="claro" onClick={onManter}>Manter evento</Botao>
      </div>
    </section>
  );
}
