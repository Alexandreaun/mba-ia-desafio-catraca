import Link from './Link';

/** Símbolo e nome da marca. Use `fundoEscuro` sobre a cor tinta. */
export default function Logo({ href = '/', fundoEscuro = false }) {
  const bracos = fundoEscuro ? 'var(--tomate-claro)' : 'var(--tomate)';
  const centro = fundoEscuro ? 'var(--branco)' : 'var(--tinta)';

  return (
    <Link className="ct-logo" href={href} aria-label="Catraca, início">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <g stroke={bracos} strokeWidth={6} strokeLinecap="round">
          <path d="M18 18V4" />
          <path d="M18 18l12.5 7.5" />
          <path d="M18 18L5.5 25.5" />
        </g>
        <circle cx={18} cy={18} r={6.5} fill={centro} />
      </svg>
      <span>catraca</span>
    </Link>
  );
}
