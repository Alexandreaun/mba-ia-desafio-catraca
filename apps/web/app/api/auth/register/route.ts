import { backendPost } from "@/lib/backend";
import { corpoAuthValido, lerCorpo, respostaComSessao, respostaErro, respostaFalhaInesperada, texto } from "@/lib/resposta-auth";

const MENSAGEM_POR_STATUS: Record<number, string> = {
  409: "E-mail já cadastrado",
  422: "Confira os dados.",
};

export async function POST(request: Request): Promise<Response> {
  const corpo = await lerCorpo(request);
  const backend = await backendPost("/api/auth/register", {
    name: texto(corpo["nome"]),
    email: texto(corpo["email"]),
    password: texto(corpo["senha"]),
  });

  if (backend.status === 201 && corpoAuthValido(backend.corpo)) return respostaComSessao(backend.corpo, texto(corpo["voltar"]));
  const mensagem = MENSAGEM_POR_STATUS[backend.status];
  if (mensagem) return respostaErro(backend.status, mensagem);
  return respostaFalhaInesperada();
}
