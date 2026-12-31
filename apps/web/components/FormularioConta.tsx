"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { erroDosCampos, normalizarCampos, type CamposConta } from "@/lib/validacao-conta";
import Botao from "./Botao";
import CampoTexto from "./CampoTexto";

type FormularioContaProps = {
  criando?: boolean;
  erro?: string;
  enviando?: boolean;
  onEnviar?: (campos: CamposConta) => void;
};

/** Sign-in and sign-up form. `criando` also asks for the name. */
export default function FormularioConta({ criando = false, erro = "", enviando = false, onEnviar }: FormularioContaProps) {
  const [campos, setCampos] = useState<CamposConta>({ nome: "", email: "", senha: "" });
  const [erroLocal, setErroLocal] = useState("");
  const mensagem = erroLocal || erro;

  function mudar(e: ChangeEvent<HTMLInputElement>): void {
    setCampos({ ...campos, [e.target.name]: e.target.value });
  }

  function enviar(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const normalizados = normalizarCampos(campos);
    const problema = erroDosCampos(normalizados, criando);
    setErroLocal(problema ?? "");
    if (!problema) onEnviar?.(normalizados);
  }

  return (
    <form onSubmit={enviar} noValidate className="my-5 flex flex-col gap-4">
      {criando && <CampoTexto rotulo="Nome" name="nome" autoComplete="name" value={campos.nome} onChange={mudar} required />}
      <CampoTexto rotulo="E-mail" name="email" type="email" autoComplete="email" value={campos.email} onChange={mudar} required />
      <CampoTexto rotulo="Senha" name="senha" type="password" autoComplete={criando ? "new-password" : "current-password"} value={campos.senha} onChange={mudar} required />
      {mensagem && <div className="font-bold text-tomate-texto" role="alert">{mensagem}</div>}
      <Botao type="submit" tamanho="largo" disabled={enviando}>{criando ? "Criar conta" : "Entrar"}</Botao>
    </form>
  );
}
