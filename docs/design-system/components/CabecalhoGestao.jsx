import { dataPorExtenso, plural, reais } from '../utils/formatar';
import SituacaoEvento from './SituacaoEvento';

/** Nome, dados e ações do evento na página de gestão. Os botões entram em `children`. */
export default function CabecalhoGestao({ evento, children }) {
  return (
    <div className="pg-cabeca">
      <div className="pg-gestao__titulo">
        <SituacaoEvento situacao={evento.situacao} />
        <h1 className="ct-titulo">{evento.nome}</h1>
        <p>
          {dataPorExtenso(evento.inicio)} · {evento.local}<br />
          Lotação de {plural(evento.lotacao, 'vaga')} · {reais(evento.preco)} por ingresso
        </p>
      </div>
      {children && <div className="pg-acoes">{children}</div>}
    </div>
  );
}
