/** Confirmados e pendentes sobre a lotação. `noPainel` usa a versão alta, para fundo amarelo. */
export default function BarraOcupacao({ confirmados, pendentes, lotacao, noPainel = false }) {
  const livres = Math.max(lotacao - confirmados - pendentes, 0);

  return (
    <div
      className={`ct-ocupacao${noPainel ? ' ct-ocupacao--painel' : ''}`}
      role="img"
      aria-label={`${confirmados + pendentes} de ${lotacao} vagas ocupadas`}
    >
      <i className="c" style={{ '--n': confirmados }} />
      <i className="p" style={{ '--n': pendentes }} />
      <i style={{ '--n': livres }} />
    </div>
  );
}
