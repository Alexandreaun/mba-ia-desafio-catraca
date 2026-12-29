import { dataPorExtenso, plural, reais } from '../utils/formatar';
import { vagasDisponiveis, vagasOcupadas } from '../utils/regras';
import BarraOcupacao from './BarraOcupacao';
import Botao from './Botao';
import SituacaoEvento from './SituacaoEvento';

/** Evento na lista do organizador. */
export default function LinhaEvento({ evento }) {
  const { confirmados, pendentes, lotacao, estornados } = evento;
  const resumo = evento.situacao === 'cancelado'
    ? `${plural(estornados, 'estornado')}, 0 vagas disponíveis`
    : `${plural(confirmados, 'confirmado')}, ${plural(pendentes, 'pendente')}, ${plural(vagasDisponiveis(evento), 'disponível', 'disponíveis')}`;

  return (
    <article className="ct-linha">
      <div className="ct-linha__evento">
        <SituacaoEvento situacao={evento.situacao} />
        <h2>{evento.nome}</h2>
        <p>{dataPorExtenso(evento.inicio)}<br />{evento.local}</p>
      </div>
      <div className="ct-linha__vagas">
        <strong>{vagasOcupadas(evento)} de {lotacao} vagas ocupadas</strong>
        <BarraOcupacao confirmados={confirmados} pendentes={pendentes} lotacao={lotacao} />
        <small>{resumo}</small>
      </div>
      <div className="ct-linha__receita">
        <small>Receita</small>
        <strong>{reais(evento.receita)}</strong>
      </div>
      <Botao href={`/organizador/eventos/${evento.id}`} variante="contorno" aria-label={`Gerenciar ${evento.nome}`}>Gerenciar</Botao>
    </article>
  );
}
