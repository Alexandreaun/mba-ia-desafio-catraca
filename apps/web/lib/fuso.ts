/** Every date typed in the form is a São Paulo wall-clock time (no DST since 2019). */
export const FUSO = "America/Sao_Paulo";
const OFFSET = "-03:00";

export type CamposData = { data: string; hora: string };

/** "2027-01-16" + "20:00" → "2027-01-16T20:00:00-03:00". */
export function camposParaIso(data: string, hora: string): string {
  return `${data}T${hora}:00${OFFSET}`;
}

export function isoParaCampos(iso: string): CamposData {
  const partes = partesEmSaoPaulo(new Date(iso));
  return { data: `${partes.year}-${partes.month}-${partes.day}`, hora: `${partes.hour}:${partes.minute}` };
}

/** Today's date in São Paulo as yyyy-mm-dd, for the form's date checks. */
export function hojeEmSaoPaulo(agora: Date = new Date()): string {
  const partes = partesEmSaoPaulo(agora);
  return `${partes.year}-${partes.month}-${partes.day}`;
}

function partesEmSaoPaulo(data: Date): Record<"year" | "month" | "day" | "hour" | "minute", string> {
  const formato = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const partes = Object.fromEntries(formato.formatToParts(data).map((parte) => [parte.type, parte.value]));
  return { year: partes["year"] ?? "", month: partes["month"] ?? "", day: partes["day"] ?? "", hour: partes["hour"] ?? "", minute: partes["minute"] ?? "" };
}
