import { backendPost } from "@/lib/backend";
import { corpoAuthValido, lerCorpo, respostaComSessao, respostaErro, respostaFalhaInesperada, texto } from "@/lib/resposta-auth";

const CREDENCIAIS_INVALIDAS = "E-mail ou senha inválidos";

export async function POST(request: Request): Promise<Response> {
  const corpo = await lerCorpo(request);
  const backend = await backendPost("/api/auth/login", { email: texto(corpo["email"]), password: texto(corpo["senha"]) });

  if (backend.status === 200 && corpoAuthValido(backend.corpo)) return respostaComSessao(backend.corpo, texto(corpo["voltar"]));
  // Same generic message for unknown email, wrong password and malformed input.
  if (backend.status === 401 || backend.status === 422) return respostaErro(401, CREDENCIAIS_INVALIDAS);
  return respostaFalhaInesperada();
}
