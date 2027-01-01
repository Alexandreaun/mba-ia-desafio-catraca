import { FUSO } from "./fuso";

const SEM_DATA = "Data e hora";

/** "Domingo, 10 de janeiro de 2027, 20h" (or "20h30"), in São Paulo time. */
export function dataPorExtenso(iso: string): string {
  const data = new Date(iso);
  if (!iso || Number.isNaN(data.getTime())) return SEM_DATA;
  const dia = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(data);
  const texto = dia.replace(/-feira/, "");
  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}, ${horaCurta(data)}`;
}

/** Day, month and hour drawn on the poster; placeholders while the form is empty. */
export function partesDaData(iso: string): { dia: string; mes: string; hora: string } {
  const data = new Date(iso);
  if (!iso || Number.isNaN(data.getTime())) return { dia: "", mes: "data", hora: "" };
  const dia = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, day: "numeric" }).format(data);
  const mes = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, month: "long" }).format(data);
  return { dia, mes, hora: horaCurta(data) };
}

/** "R$ 30", "R$ 30,50", "R$ 1.680": cents only when there are any. */
export function reais(centavos: number): string {
  const inteiro = centavos % 100 === 0;
  const valor = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: inteiro ? 0 : 2, maximumFractionDigits: 2 }).format(centavos / 100);
  return `R$ ${valor}`;
}

/** "1 vaga", "80 vagas"; irregular plurals go in `plural`. */
export function plural(n: number, singular: string, pluralForma = `${singular}s`): string {
  return `${n} ${n === 1 ? singular : pluralForma}`;
}

function horaCurta(data: Date): string {
  const [hora, minuto] = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(data).split(":");
  const h = String(Number(hora));
  return minuto === "00" ? `${h}h` : `${h}h${minuto}`;
}
