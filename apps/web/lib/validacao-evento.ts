import { camposParaIso } from "./fuso";
import { lerPreco } from "./preco";

export type CamposEvento = { nome: string; data: string; hora: string; local: string; lotacao: string; preco: string };
export type ErrosEvento = Partial<Record<keyof CamposEvento, string>>;

export const MENSAGENS = {
  nome: "Preencha o nome.",
  local: "Preencha o local.",
  data: "Preencha a data e a hora.",
  passado: "A data do evento precisa estar no futuro",
  lotacao: "Use um número inteiro, no mínimo 1.",
  abaixoOcupadas: "A lotação não pode ser menor que as vagas já ocupadas",
  preco: "O preço precisa ser maior que zero.",
} as const;

export const CAMPOS_VAZIOS: CamposEvento = { nome: "", data: "", hora: "", local: "", lotacao: "", preco: "" };

/** Errors per field; empty object when the form can be sent. `ocupadas` is the minimum capacity. */
export function validarEvento(campos: CamposEvento, ocupadas: number, agora: Date = new Date()): ErrosEvento {
  const erros: ErrosEvento = {};
  if (campos.nome.trim().length < 2) erros.nome = MENSAGENS.nome;
  if (campos.local.trim().length < 2) erros.local = MENSAGENS.local;
  const erroData = validarData(campos, agora);
  if (erroData) erros.data = erroData;
  const erroLotacao = validarLotacao(campos.lotacao, ocupadas);
  if (erroLotacao) erros.lotacao = erroLotacao;
  if ((lerPreco(campos.preco) ?? 0) <= 0) erros.preco = MENSAGENS.preco;
  return erros;
}

function validarData(campos: CamposEvento, agora: Date): string | null {
  if (!campos.data || !campos.hora) return MENSAGENS.data;
  const inicio = new Date(camposParaIso(campos.data, campos.hora));
  if (Number.isNaN(inicio.getTime())) return MENSAGENS.data;
  return inicio.getTime() <= agora.getTime() ? MENSAGENS.passado : null;
}

function validarLotacao(texto: string, ocupadas: number): string | null {
  const lotacao = Number(texto);
  if (!/^\d+$/.test(texto.trim()) || lotacao < 1) return MENSAGENS.lotacao;
  return lotacao < ocupadas ? MENSAGENS.abaixoOcupadas : null;
}
