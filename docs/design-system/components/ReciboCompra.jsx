import { dataPorExtenso, reais } from '../utils/formatar';
import StatusIngresso from './StatusIngresso';

/** Ingresso recém-comprado, com o código em destaque. */
export default function ReciboCompra({ ingresso }) {
  const { evento, status, codigo, valorPago } = ingresso;

  return (
    <article className="ct-ingresso">
      <div className="ct-ingresso__dados">
        <StatusIngresso status={status} />
        <h2>{evento.nome}</h2>
        <p>{dataPorExtenso(evento.inicio)}<br />{evento.local}</p>
        <strong>{reais(valorPago)}</strong>
      </div>
      <div className="ct-ingresso__codigo">
        <span>Código do ingresso</span>
        <strong>{codigo}</strong>
      </div>
    </article>
  );
}
