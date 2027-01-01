import Link from "./Link";

type LogoProps = {
  href?: string;
  fundoEscuro?: boolean;
};

/** Brand symbol and name. Use `fundoEscuro` over the tinta color. */
export default function Logo({ href = "/", fundoEscuro = false }: LogoProps) {
  const bracos = fundoEscuro ? "var(--color-tomate-claro)" : "var(--color-tomate)";
  const centro = fundoEscuro ? "var(--color-branco)" : "var(--color-tinta)";

  return (
    <Link className="inline-flex min-h-12 items-center gap-2.5 text-inherit no-underline" href={href} aria-label="Catraca, início">
      <svg className="size-9 flex-none" viewBox="0 0 36 36" aria-hidden="true">
        <g stroke={bracos} strokeWidth={6} strokeLinecap="round">
          <path d="M18 18V4" />
          <path d="M18 18l12.5 7.5" />
          <path d="M18 18L5.5 25.5" />
        </g>
        <circle cx={18} cy={18} r={6.5} fill={centro} />
      </svg>
      <span className="text-[25px] leading-normal font-black tracking-[-0.02em] [font-variation-settings:'wdth'_120]">catraca</span>
    </Link>
  );
}
