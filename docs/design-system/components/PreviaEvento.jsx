import { dataPorExtenso, reais } from '../utils/formatar';
import Cartaz from './Cartaz';

/** Como o evento vai aparecer na vitrine. Aceita campos ainda vazios. */
export default function PreviaEvento({ evento }) {
  return (
    <aside className="pg-previa" aria-label="Prévia na vitrine">
      <h2>Na vitrine</h2>
      <Cartaz evento={evento} />
      <div>
        <h3>{evento.nome || 'Nome do evento'}</h3>
        <p>{dataPorExtenso(evento.inicio)}<br />{evento.local || 'Local'}</p>
      </div>
      <strong>{evento.preco > 0 ? reais(evento.preco) : 'Preço'}</strong>
      <small>O cartaz é montado com a data do evento.</small>
    </aside>
  );
}
