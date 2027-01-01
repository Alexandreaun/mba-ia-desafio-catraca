import type { ReactNode } from "react";

type TituloProps = {
  as?: "h1" | "h2";
  className?: string;
  children: ReactNode;
};

/** The design system `ct-titulo`: heavy, slightly wide Archivo. */
export default function Titulo({ as: Tag = "h1", className = "", children }: TituloProps) {
  return <Tag className={`m-0 font-extrabold leading-[1.05] [font-variation-settings:'wdth'_112] ${className}`}>{children}</Tag>;
}
