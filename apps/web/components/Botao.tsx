import type { ButtonHTMLAttributes } from "react";
import Link from "./Link";

export type VarianteBotao = "principal" | "escuro" | "contorno" | "perigo" | "claro" | "link" | "sair";
export type TamanhoBotao = "normal" | "pequeno" | "largo";

type BotaoProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  href?: string;
};

const BASE = "inline-flex cursor-pointer items-center justify-center font-bold whitespace-nowrap no-underline disabled:cursor-not-allowed disabled:opacity-70";

const VARIANTES: Record<VarianteBotao, string> = {
  principal: "min-h-(--altura-lg) rounded-controle bg-tomate px-6 text-branco",
  escuro: "min-h-(--altura-lg) rounded-controle bg-tinta px-6 text-branco",
  contorno: "min-h-(--altura-lg) rounded-controle border-[1.5px] border-tinta bg-branco px-6 text-tinta",
  perigo: "min-h-(--altura-lg) rounded-controle border-[1.5px] border-tomate-texto bg-branco px-6 text-tomate-texto",
  claro: "min-h-(--altura-lg) rounded-controle border-[1.5px] border-branco bg-transparent px-6 text-branco",
  link: "min-h-(--altura-sm) bg-transparent p-0 font-semibold text-tomate-texto underline",
  sair: "min-h-(--altura-sm) rounded-controle border-[1.5px] border-current bg-transparent px-4 font-semibold text-inherit",
};

const TAMANHOS: Record<TamanhoBotao, string> = {
  normal: "",
  pequeno: "min-h-(--altura-sm)! rounded-controle-sm! px-3.5! font-semibold!",
  largo: "w-full min-h-(--altura-xl)! text-lg",
};

/** Button. With `href` it becomes a link with the same look. */
export default function Botao({ variante = "principal", tamanho = "normal", href, type = "button", className = "", ...resto }: BotaoProps) {
  const classes = [BASE, VARIANTES[variante], TAMANHOS[tamanho], className].filter(Boolean).join(" ");
  if (href) return <Link href={href} className={classes} aria-label={resto["aria-label"]}>{resto.children}</Link>;
  return <button type={type} className={classes} {...resto} />;
}
