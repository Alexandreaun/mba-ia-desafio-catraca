import { reais } from '../utils/formatar';
import { vagasDisponiveis, vagasOcupadas } from '../utils/regras';
import BarraOcupacao from './BarraOcupacao';

/** Os seis números do evento, com vendas da vitrine e da API (R12). */
export default function PainelEvento({ evento }) {
  const { confirmados, pendentes, checkins, receita, estornados, lotacao } = evento;
  const numeros = [
    ['Confirmados', confirmados],
    ['Pendentes', pendentes],
    ['Check-ins', checkins],
    ['Vagas disponíveis', vagasDisponiveis(evento)],
    ['Receita', reais(receita)],
    ['Estornados', estornados],
  ];

  return (
    <section className="ct-painel" aria-label="Painel do evento">
      <header>
        <h2>Painel</h2>
        <span>Vendas da vitrine e da API de parceiros</span>
      </header>
      <dl>
        {numeros.map(([nome, valor]) => (
          <div key={nome}><dt>{nome}</dt><dd>{valor}</dd></div>
        ))}
      </dl>
      <div>
        <BarraOcupacao confirmados={confirmados} pendentes={pendentes} lotacao={lotacao} noPainel />
        <footer style={{ marginTop: 8 }}>
          <strong>{vagasOcupadas(evento)} de {lotacao} vagas ocupadas</strong>
          <div className="ct-legenda">
            <span><i style={{ background: 'var(--status-confirmado)' }} />Confirmados</span>
            <span><i style={{ background: 'var(--tomate)' }} />Pendentes</span>
            <span><i style={{ background: 'var(--branco)' }} />{evento.situacao === 'cancelado' ? 'Fora de venda' : 'Disponíveis'}</span>
          </div>
        </footer>
      </div>
    </section>
  );
}
