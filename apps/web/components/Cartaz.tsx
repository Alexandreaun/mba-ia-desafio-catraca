import type { ReactNode } from "react";
import { partesDaData } from "@/lib/formatar";

/** `texto` is the fill class for the date drawn over the shapes. */
type Desenho = { texto: string; formas: ReactNode };

// Six drawings. The variation comes from the event id, so it does not change between screens.
const DESENHOS: readonly Desenho[] = [
  // Catraca
  {
    texto: "fill-tinta",
    formas: (
      <>
        <rect width={400} height={250} className="fill-amarelo" />
        <g transform="translate(16 0)">
          <path d="M220 0h180v250H220z" className="fill-cartaz-ambar" />
          <g strokeLinecap="round" fill="none">
            <g stroke="#8A5A00" strokeWidth={34}>
              <path d="M296 128V4" />
              <path d="M296 128l108 62" />
              <path d="M296 128l-50 36" />
            </g>
            <g className="stroke-tinta" strokeWidth={16}>
              <path d="M292 124V4" />
              <path d="M292 124l108 62" />
              <path d="M292 124l-48 34" />
            </g>
          </g>
          <circle cx={296} cy={128} r={46} className="fill-tinta" />
          <circle cx={296} cy={128} r={22} className="fill-amarelo" />
        </g>
      </>
    ),
  },
  // Arcos
  {
    texto: "fill-branco",
    formas: (
      <>
        <rect width={400} height={250} className="fill-verde" />
        <g>
          <circle cx={400} cy={250} r={236} className="fill-cartaz-verde-escuro" />
          <circle cx={400} cy={250} r={190} className="fill-amarelo" />
          <circle cx={400} cy={250} r={142} className="fill-tomate" />
          <circle cx={400} cy={250} r={92} className="fill-cartaz-verde-escuro" />
          <circle cx={400} cy={250} r={44} className="fill-amarelo" />
        </g>
      </>
    ),
  },
  // Bilhete
  {
    texto: "fill-branco",
    formas: (
      <>
        <rect width={400} height={250} className="fill-azul" />
        <g>
          <g transform="rotate(-18 300 130)">
            <path d="M212 66h196v34a18 18 0 0 0 0 36v34H212v-34a18 18 0 0 0 0-36z" className="fill-cartaz-azul-escuro" />
            <path d="M196 92h196v34a18 18 0 0 0 0 36v34H196v-34a18 18 0 0 0 0-36z" className="fill-branco" />
            <path d="M340 100v88" className="stroke-azul" strokeWidth={5} strokeDasharray="9 8" />
            <circle cx={272} cy={144} r={30} className="fill-tomate" />
          </g>
        </g>
      </>
    ),
  },
  // Plateia
  {
    texto: "fill-tinta",
    formas: (
      <>
        <rect width={400} height={250} className="fill-cartaz-rosa" />
        <g>
          <path d="M210 0h150l80 250H150z" fill="#F0A0B2" />
          <path d="M262 0h50l58 250H214z" className="fill-branco" />
          <g className="fill-tomate-escuro">
            <circle cx={230} cy={196} r={22} />
            <path d="M190 260c0-34 16-46 40-46s40 12 40 46z" />
            <circle cx={312} cy={180} r={24} />
            <path d="M268 260c0-40 18-56 44-56s44 16 44 56z" />
            <circle cx={386} cy={198} r={22} />
            <path d="M346 260c0-34 16-46 40-46s40 12 40 46z" />
          </g>
        </g>
      </>
    ),
  },
  // Faixas
  {
    texto: "fill-branco",
    formas: (
      <>
        <rect width={400} height={250} className="fill-tinta" />
        <g transform="translate(24 0)">
          <path d="M200 250L340 0h60v36L280 250z" className="fill-tomate" />
          <path d="M280 250L400 36v110l-58 104z" className="fill-texto-2" />
          <path d="M150 250L290 0h50L200 250z" className="fill-amarelo" />
        </g>
      </>
    ),
  },
  // Recortes
  {
    texto: "fill-tinta",
    formas: (
      <>
        <rect width={400} height={250} className="fill-cartaz-ceu" />
        <g>
          <path d="M210 0h95v125a95 95 0 0 1-95-95z" className="fill-verde" />
          <path d="M305 0h95a95 95 0 0 1-95 95z" className="fill-tomate" />
          <path d="M305 125h95v125a95 125 0 0 1-95-125z" className="fill-azul" />
          <path d="M210 250a95 95 0 0 1 95-95v95z" className="fill-tomate" />
          <circle cx={352} cy={124} r={26} className="fill-verde" />
        </g>
      </>
    ),
  },
];

type CartazProps = { eventoId: string; inicio: string };

/** Event image built from its date. Decorative: repeat the date as text next to it. */
export default function Cartaz({ eventoId, inicio }: CartazProps) {
  const { dia, mes, hora } = partesDaData(inicio);
  const { texto, formas } = DESENHOS[variacao(eventoId)] ?? DESENHOS[0]!;

  return (
    <div className="aspect-8/5 w-full overflow-hidden rounded-midia leading-0">
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMinYMid slice" aria-hidden="true" className="block h-full w-full">
        {formas}
        <g fontFamily="Archivo, 'Helvetica Neue', Arial, sans-serif" className={texto}>
          <text x={22} y={142} fontSize={138} fontWeight={900} letterSpacing={-6}>{dia}</text>
          <text x={26} y={190} fontSize={36} fontWeight={800}>{mes}</text>
          <text x={27} y={225} fontSize={21} fontWeight={600}>{hora}</text>
        </g>
      </svg>
    </div>
  );
}

function variacao(eventoId: string): number {
  let soma = 0;
  for (const letra of eventoId) soma = (soma + letra.charCodeAt(0)) % DESENHOS.length;
  return soma;
}
