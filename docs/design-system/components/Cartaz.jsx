import { partesDaData, variacaoDoCartaz } from '../utils/formatar';

// Seis desenhos. A variação sai do evento, então não muda entre as telas.
const DESENHOS = [
  // Catraca
  {
    texto: 'var(--tinta)',
    formas: (
      <>
        <rect width={400} height={250} fill="var(--amarelo)" />
        <g transform="translate(16 0)">
          <path d="M220 0h180v250H220z" fill="var(--cartaz-ambar)" />
          <g strokeLinecap="round" fill="none">
            <g stroke="#8A5A00" strokeWidth={34}>
              <path d="M296 128V4" />
              <path d="M296 128l108 62" />
              <path d="M296 128l-50 36" />
            </g>
            <g stroke="var(--tinta)" strokeWidth={16}>
              <path d="M292 124V4" />
              <path d="M292 124l108 62" />
              <path d="M292 124l-48 34" />
            </g>
          </g>
          <circle cx={296} cy={128} r={46} fill="var(--tinta)" />
          <circle cx={296} cy={128} r={22} fill="var(--amarelo)" />
        </g>
      </>
    ),
  },
  // Arcos
  {
    texto: 'var(--branco)',
    formas: (
      <>
        <rect width={400} height={250} fill="var(--verde)" />
        <g>
          <circle cx={400} cy={250} r={236} fill="var(--cartaz-verde-escuro)" />
          <circle cx={400} cy={250} r={190} fill="var(--amarelo)" />
          <circle cx={400} cy={250} r={142} fill="var(--tomate)" />
          <circle cx={400} cy={250} r={92} fill="var(--cartaz-verde-escuro)" />
          <circle cx={400} cy={250} r={44} fill="var(--amarelo)" />
        </g>
      </>
    ),
  },
  // Bilhete
  {
    texto: 'var(--branco)',
    formas: (
      <>
        <rect width={400} height={250} fill="var(--azul)" />
        <g>
          <g transform="rotate(-18 300 130)">
            <path d="M212 66h196v34a18 18 0 0 0 0 36v34H212v-34a18 18 0 0 0 0-36z" fill="var(--cartaz-azul-escuro)" />
            <path d="M196 92h196v34a18 18 0 0 0 0 36v34H196v-34a18 18 0 0 0 0-36z" fill="var(--branco)" />
            <path d="M340 100v88" stroke="var(--azul)" strokeWidth={5} strokeDasharray="9 8" />
            <circle cx={272} cy={144} r={30} fill="var(--tomate)" />
          </g>
        </g>
      </>
    ),
  },
  // Plateia
  {
    texto: 'var(--tinta)',
    formas: (
      <>
        <rect width={400} height={250} fill="var(--cartaz-rosa)" />
        <g>
          <path d="M210 0h150l80 250H150z" fill="#F0A0B2" />
          <path d="M262 0h50l58 250H214z" fill="var(--branco)" />
          <g fill="var(--tomate-escuro)">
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
    texto: 'var(--branco)',
    formas: (
      <>
        <rect width={400} height={250} fill="var(--tinta)" />
        <g transform="translate(24 0)">
          <path d="M200 250L340 0h60v36L280 250z" fill="var(--tomate)" />
          <path d="M280 250L400 36v110l-58 104z" fill="var(--texto-2)" />
          <path d="M150 250L290 0h50L200 250z" fill="var(--amarelo)" />
        </g>
      </>
    ),
  },
  // Recortes
  {
    texto: 'var(--tinta)',
    formas: (
      <>
        <rect width={400} height={250} fill="var(--cartaz-ceu)" />
        <g>
          <path d="M210 0h95v125a95 95 0 0 1-95-95z" fill="var(--verde)" />
          <path d="M305 0h95a95 95 0 0 1-95 95z" fill="var(--tomate)" />
          <path d="M305 125h95v125a95 125 0 0 1-95-125z" fill="var(--azul)" />
          <path d="M210 250a95 95 0 0 1 95-95v95z" fill="var(--tomate)" />
          <circle cx={352} cy={124} r={26} fill="var(--verde)" />
        </g>
      </>
    ),
  },
];

/** Imagem do evento, montada com a data. É decorativa: repita a data em texto. */
export default function Cartaz({ evento, variacao }) {
  const { dia, mes, hora } = partesDaData(evento.inicio);
  const { texto, formas } = DESENHOS[variacao ?? variacaoDoCartaz(evento)];

  return (
    <div className="ct-cartaz">
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
        {formas}
        <g fontFamily="Archivo, 'Helvetica Neue', Arial, sans-serif" fill={texto}>
          <text x={22} y={142} fontSize={138} fontWeight={900} letterSpacing={-6}>{dia}</text>
          <text x={26} y={190} fontSize={36} fontWeight={800}>{mes}</text>
          <text x={27} y={225} fontSize={21} fontWeight={600}>{hora}</text>
        </g>
      </svg>
    </div>
  );
}
