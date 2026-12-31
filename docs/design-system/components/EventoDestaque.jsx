import { dataPorExtenso, plural, reais } from '../utils/formatar';
import { vagasDisponiveis } from '../utils/regras';
import Botao from './Botao';
import Cartaz from './Cartaz';

/** Próximo evento, em destaque na vitrine: cartaz grande com canhoto. */
export default function EventoDestaque({ evento }) {
  const vagas = vagasDisponiveis(evento);

  return (
    <article className="ct-destaque">
      <Cartaz evento={evento} />
      <div className="ct-destaque__canhoto">
        <div>
          <strong style={{ fontWeight: 600 }}>Próximo evento</strong>
          <h2 className="ct-titulo">{evento.nome}</h2>
          <p>{dataPorExtenso(evento.inicio)}<br />{evento.local}</p>
        </div>
        <div>
          <div className="ct-destaque__preco">
            <strong>{reais(evento.preco)}</strong>
            <span>{vagas > 0 ? plural(vagas, 'vaga disponível', 'vagas disponíveis') : 'Ingressos esgotados'}</span>
          </div>
          <Botao href={`/eventos/${evento.id}`} tamanho="largo">Ver evento</Botao>
        </div>
      </div>
    </article>
  );
}
