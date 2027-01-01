export type CamposConta = { nome: string; email: string; senha: string };

const SENHA_MINIMA = 8;
const FORMATO_EMAIL = /^\S+@\S+\.\S+$/;

/** Client-side checks before calling the server; returns the message to show, or null. */
export function erroDosCampos(campos: CamposConta, criando: boolean): string | null {
  if ((criando && !campos.nome) || !campos.email || !campos.senha) return "Preencha todos os campos.";
  if (!FORMATO_EMAIL.test(campos.email)) return "Confira o e-mail.";
  if (criando && campos.senha.length < SENHA_MINIMA) return "A senha precisa ter pelo menos 8 caracteres.";
  return null;
}

export function normalizarCampos(campos: CamposConta): CamposConta {
  return { nome: campos.nome.trim(), email: campos.email.trim().toLowerCase(), senha: campos.senha };
}
