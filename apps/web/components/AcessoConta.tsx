"use client";

import { useState } from "react";
import type { CamposConta } from "@/lib/validacao-conta";
import FormularioConta from "./FormularioConta";

type AcessoContaProps = { criando?: boolean };

type RespostaBff = { destino?: string; erro?: string };

const FALHA_REDE = "Não foi possível concluir agora. Tente de novo.";

/** Sends the account form to the BFF, which sets the session cookie. */
export default function AcessoConta({ criando = false }: AcessoContaProps) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(campos: CamposConta): Promise<void> {
    setEnviando(true);
    const resposta = await postar(criando ? "/api/auth/register" : "/api/auth/login", campos);
    // Full navigation so the server-rendered top bar picks up the new session.
    if (resposta.destino) return window.location.assign(resposta.destino);
    setErro(resposta.erro ?? FALHA_REDE);
    setEnviando(false);
  }

  return <FormularioConta criando={criando} erro={erro} enviando={enviando} onEnviar={(campos) => void enviar(campos)} />;
}

async function postar(caminho: string, campos: CamposConta): Promise<RespostaBff> {
  const voltar = new URLSearchParams(window.location.search).get("voltar");
  try {
    const resposta = await fetch(caminho, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...campos, voltar }),
    });
    return (await resposta.json()) as RespostaBff;
  } catch {
    return { erro: FALHA_REDE };
  }
}
