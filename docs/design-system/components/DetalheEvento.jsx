import { dataPorExtenso, plural, reais } from '../utils/formatar';
import { vagasDisponiveis } from '../utils/regras';
import Aviso from './Aviso';
import Botao from './Botao';
import Cartaz from './Cartaz';
import IngressosEsgotados from './IngressosEsgotados';

/** Evento com preço e compra. Cada compra é de um ingresso (R06). */
export default function DetalheEvento({ evento, usuario = null, comprando = false, onComprar }) {
  const vagas = vagasDisponiveis(evento);
  const organizador = usuario?.papel === 'organizador';

  return (
    <article className="ct-destaque pg-evento">
      <Cartaz evento={evento} />
      <div className="ct-destaque__canhoto">
        <h1 className="ct-titulo">{evento.nome}</h1>
        <p className="pg-evento__local"><strong>{dataPorExtenso(evento.inicio)}</strong><br />{evento.local}</p>
        <div className="ct-destaque__preco">
          <strong>{reais(evento.preco)}</strong>
          {vagas > 0 && <span>{plural(vagas, 'vaga disponível', 'vagas disponíveis')}</span>}
        </div>
        {vagas < 1 && <IngressosEsgotados />}
        {vagas > 0 && organizador && <Aviso>A compra é feita com conta de participante.</Aviso>}
        {vagas > 0 && !organizador && (
          <>
            <Botao tamanho="largo" disabled={comprando} onClick={() => onComprar?.(evento)}>Comprar ingresso</Botao>
            <small>Cada compra é de um ingresso.{!usuario && ' Você entra na sua conta antes de comprar.'}</small>
          </>
        )}
      </div>
    </article>
  );
}
