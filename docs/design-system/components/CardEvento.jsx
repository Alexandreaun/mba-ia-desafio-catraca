import { dataPorExtenso, plural, reais } from '../utils/formatar';
import { vagasDisponiveis } from '../utils/regras';
import Botao from './Botao';
import Cartaz from './Cartaz';
import Link from './Link';

/** Evento na grade da vitrine. */
export default function CardEvento({ evento }) {
  const vagas = vagasDisponiveis(evento);
  const href = `/eventos/${evento.id}`;

  return (
    <article className="ct-evento">
      <Cartaz evento={evento} />
      <div style={{ flex: 1 }}>
        <h3><Link href={href}>{evento.nome}</Link></h3>
        <p>{dataPorExtenso(evento.inicio)}<br />{evento.local}</p>
      </div>
      <footer>
        <div>
          <strong>{reais(evento.preco)}</strong>
          {vagas > 0
            ? <span>{plural(vagas, 'vaga disponível', 'vagas disponíveis')}</span>
            : <span className="ct-sem-vaga">Ingressos esgotados</span>}
        </div>
        <Botao href={href} variante="contorno" aria-label={`Ver ${evento.nome}`}>Ver evento</Botao>
      </footer>
    </article>
  );
}
