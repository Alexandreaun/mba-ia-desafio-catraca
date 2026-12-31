import type { Metadata } from "next";
import AcessoConta from "@/components/AcessoConta";
import Botao from "@/components/Botao";
import LayoutConta from "@/components/LayoutConta";

export const metadata: Metadata = { title: "Entrar — Catraca" };

export default function Entrar() {
  return (
    <LayoutConta titulo="Entre na sua conta">
      <AcessoConta />
      <p className="m-0">Ainda não tem conta? <Botao href="/criar-conta" variante="link">Criar conta</Botao></p>
    </LayoutConta>
  );
}
