import type { Metadata } from "next";
import AcessoConta from "@/components/AcessoConta";
import Botao from "@/components/Botao";
import LayoutConta from "@/components/LayoutConta";

export const metadata: Metadata = { title: "Criar conta — Catraca" };

export default function CriarConta() {
  return (
    <LayoutConta titulo="Crie sua conta">
      <AcessoConta criando />
      <p className="m-0">Já tem conta? <Botao href="/entrar" variante="link">Entrar</Botao></p>
    </LayoutConta>
  );
}
