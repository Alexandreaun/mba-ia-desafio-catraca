import { dataPorExtenso, reais } from '../utils/formatar';
import Cartaz from './Cartaz';
import SeloCheckin from './SeloCheckin';
import StatusIngresso from './StatusIngresso';

const ENCERRADOS = ['declined', 'cancelled', 'refunded'];

/** Ingresso em Meus ingressos. O valor é o pago na compra, não o preço atual. */
export default function CardIngresso({ ingresso }) {
  const { evento, status, checkedIn, codigo, valorPago } = ingresso;

  return (
    <article className={`ct-ingresso${ENCERRADOS.includes(status) ? ' ct-ingresso--encerrado' : ''}`}>
      <Cartaz evento={evento} />
      <div className="ct-ingresso__dados">
        <div className="ct-ingresso__selos">
          <StatusIngresso status={status} />
          {checkedIn && <SeloCheckin />}
        </div>
        <h2>{evento.nome}</h2>
        <p>{dataPorExtenso(evento.inicio)}<br />{evento.local}</p>
      </div>
      <div className="ct-ingresso__codigo">
        <span>Código</span>
        <strong>{codigo}</strong>
        <span>{reais(valorPago)}</span>
      </div>
    </article>
  );
}
