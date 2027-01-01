const FORMATO = /^\d+([.,]\d{1,2})?$/;

/** "30" → 3000, "30,5" → 3050, "30,50" → 3050; null when it is not a price. */
export function lerPreco(texto: string): number | null {
  const limpo = texto.trim();
  if (!FORMATO.test(limpo)) return null;
  const [reais, centavos = ""] = limpo.replace(",", ".").split(".");
  return Number(reais) * 100 + Number(centavos.padEnd(2, "0"));
}

/** 3050 → "30,50", 3000 → "30", to refill the form. */
export function precoParaCampo(centavos: number): string {
  if (centavos % 100 === 0) return String(centavos / 100);
  return (centavos / 100).toFixed(2).replace(".", ",");
}
