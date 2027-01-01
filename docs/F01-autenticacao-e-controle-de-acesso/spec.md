# Spec: F01. Autenticação e Controle de Acesso

## 1. Technical Overview

**O quê:** Cadastro de participante, login único por e-mail e senha (participante e organizador), sessão por JWT em cookie httpOnly, autenticação no backend e no Next.js com segredo compartilhado, política de acesso reutilizável no domínio (papel de organizador e "recurso de outro dono é tratado como inexistente"), seed idempotente com 2 organizadores e 1 participante, e as telas Entrar, Criar conta e Acesso negado.

**Por quê:** É a Foundation feature do projeto (PRD §8). A F03 depende dela diretamente; F02, F04, F05, F06 e F07 dependem dela por transitividade. Ela monta o scaffolding compartilhado: schema de usuários, middleware de autenticação, formato de erro da API, layout raiz com a BarraTopo ciente da sessão, a separação entre a área pública e a área de organizador, e o seed.

**Escopo:**
- **Incluído:**
  - Cadastro de participante e login único com redirecionamento por papel.
  - Logout.
  - Retorno seguro após login/cadastro via `?voltar=`.
  - JWT emitido pelo backend e verificado pelo backend e pelo Next.js.
  - Middleware de autenticação no backend, que só identifica o chamador.
  - Política de acesso no domínio: `assertOrganizer`, `assertOwnedBy`.
  - Formato de erro da API para o projeto todo (`{ "error": "<código>" }`).
  - Seed idempotente.
  - Banco de teste por branch.
  - Proteção de `/organizador/*` no Next.js:
    - sem sessão, redireciona para `/entrar`;
    - participante vê "Área do organizador";
    - endereço inexistente vê "Evento não encontrado".
  - Telas-casca que a F01 precisa para os próprios fluxos e que features futuras substituem:
    - vitrine `/` sem eventos (substituída pela F02);
    - "Meus eventos" em `/organizador/eventos` em estado vazio (substituída pela F03).
- **Excluído:**
  - Listagem real de eventos, página de gestão de evento e a aplicação de `assertOwnedBy` a um Evento: pertencem à F03, que consome a política de acesso entregue aqui.
  - Recuperação de senha, edição de conta e cadastro de organizador (PRD §7).

**Contratos de saída (Provides para features seguintes):**
- `req.user: { id, role }` populado pelo middleware de autenticação em toda rota do backend.
- Política de acesso no domínio: `assertOrganizer(actor)` e `assertOwnedBy(ownerId, actorId, notFoundError)`, chamadas dentro dos use cases de F03/F06/F07.
- Erros genéricos `UnauthenticatedError` (401), `ForbiddenError` (403) e a categoria `NotFoundError` (404), com corpo `{ "error": "<código>" }`.
- `getSession()` no Next.js (`{ id, nome, papel } | null`) e o redirecionamento seguro `?voltar=`.
- Componentes portados do design system (BarraTopo, Botao, CampoTexto, MensagemAcesso, EstadoVazio etc.) em `apps/web/components/`.

## 2. Architecture Impact

**Componentes afetados:**
- `apps/backend/prisma/schema.prisma`: model `User` + enum `UserRole`.
- `apps/backend/prisma/migrations/<ts>_create_users/`: nova migration.
- `apps/backend/prisma/seed.ts`: novo seed idempotente.
- `apps/backend/src/domain/_shared/`: erros genéricos e política de acesso (`actor.ts`, `access-policy.ts`).
- `apps/backend/src/domain/user/`: entidade, VOs, repositório, gateways, erros.
- `apps/backend/src/usecase/user/`: `register-user`, `authenticate-user`.
- `apps/backend/src/infra/repository/user/`: Prisma + in-memory + mapper.
- `apps/backend/src/infra/gateway/`: `bcrypt-password-hasher`, `jose-session-token`.
- `apps/backend/src/infra/http/`:
  - `middleware/auth.ts` reescrito;
  - `fastify-server.ts`, `types.ts`, `error-handler.ts`, `index.ts` modificados;
  - `user/` novo.
- `apps/backend/src/config/env.ts`, `src/main.ts`: modificados.
- `apps/backend/vitest.config.ts`, `apps/backend/tests/_shared/db.ts`: novos (banco de teste).
- `apps/web/proxy.ts`: novo (convenção de Next 16, que substitui `middleware.ts`).
- `apps/web/lib/`: `session.ts`, `redirecionamento.ts`, `backend.ts` (reescrito).
- `apps/web/app/`:
  - `layout.tsx`, `page.tsx`: modificados;
  - `entrar/`, `criar-conta/`, `organizador/`, `api/auth/`: novos.
- `apps/web/components/`: primitivos portados do design system.
- `apps/web/app/globals.css`: tokens de `docs/design-system/tokens/catraca-tokens.html`.
- `scripts/resolve-env.sh`, `scripts/init.sh`, `scripts/stop.sh`: segredo compartilhado, banco `_test` e seed.
- `apps/backend/.env.example`, `apps/web/.env.example`, `README.md`: `AUTH_JWT_SECRET` e credenciais do seed.

**Diagrama:**

```mermaid
graph TD
    A[Visitante, Participante ou Organizador] --> B["/entrar ou /criar-conta (Next.js)"]
    B --> C["POST /api/auth/login ou /register (Route Handler BFF)"]
    C --> D["Backend: POST /api/auth/login ou /register"]
    D --> E[AuthenticateUserUseCase ou RegisterUserUseCase]
    E --> F[UserRepository]
    E --> G[PasswordHasherGateway]
    E --> H[SessionTokenGateway]
    F --> I[("Postgres: users")]
    C --> J["Set-Cookie catraca_session (httpOnly)"]
    K["proxy.ts em /organizador/*"] --> L["getSession: verifica JWT com AUTH_JWT_SECRET"]
    L --> M["sem sessão: redireciona /entrar"]
    L --> N["organizador/layout.tsx: participante vê Área do organizador"]
    O["Use cases de F03/F06/F07"] --> P["assertOrganizer e assertOwnedBy (domain/_shared)"]
```

## 3. Technical Decisions

| Decisão | Abordagem Escolhida | Alternativa Considerada | Trade-off |
|---|---|---|---|
| Mecanismo de sessão | JWT HS256 (`jose`), validade de 7 dias, em cookie httpOnly `catraca_session` no domínio do Next.js | Sessão opaca em tabela | Sem tabela nem consulta por request; o logout apaga o cookie mas não revoga o token antes de expirar, o que é aceitável no escopo |
| Verificação no Next.js | `AUTH_JWT_SECRET` compartilhado; o Next verifica o JWT localmente | `GET /api/me` a cada página | Sem round-trip por página; exige o mesmo segredo nos dois `.env`, escrito pelo `init.sh` |
| Hash de senha | `bcryptjs` | `argon2` | JS puro, sem binding nativo; limite de 72 bytes vira a validação máxima da senha |
| Modelo de conta | Tabela única `users` com `role` PARTICIPANT/ORGANIZER | Tabelas separadas | Login único consulta uma tabela; o seed cria os três papéis no mesmo lugar |
| Onde fica a autorização | Middleware só autentica (`req.user = { id, role }`); o papel e a posse são checados no use case com `assertOrganizer` / `assertOwnedBy` | Middleware `require-role` por rota | Segue a regra 18 e o anti-padrão A23 da clean-arch; workers e CLIs reaproveitam a mesma regra |
| Recurso de outro dono | `assertOwnedBy` lança o mesmo `NotFoundError` que o use case lança para "não existe" | `ForbiddenError` com corpo igual ao 404 | Resposta byte-idêntica por construção (mesma instância de classe) |
| Formato de erro da API | `{ "error": "<código_minúsculo>" }` para o projeto todo; `toHttpResponse` reescrito | `{ code, message }` atual | Um formato só, já igual ao que o PRD exige da API de parceiros (F05); desvia da caixa SCREAMING_SNAKE sugerida pela clean-arch |
| BFF de auth | Route Handlers do Next (`/api/auth/register|login|logout`) chamam o backend e gravam/apagam o cookie | Navegador chamando o backend direto | O token nunca fica acessível ao JS do navegador; o backend continua sem cookies |
| Proteção de `/organizador` | `proxy.ts` redireciona quem não tem sessão; `organizador/layout.tsx` verifica o papel no servidor | Checagem só no cliente | O design exige checagem no servidor; `proxy.ts` é a convenção de Next 16 (`middleware.ts` está obsoleto) |
| Seed | `prisma/seed.ts` via `prisma db seed`, upsert por e-mail, executado pelo `init.sh` após o `migrate deploy` | Seed só manual | Idempotente por construção; ambiente local sempre tem as 3 contas |
| Banco de teste | `catraca_<branch>_test`, criado e migrado pelo `init.sh`, URL em `apps/backend/.env.test` | Só in-memory | Rotas, repositório Prisma e seed testados contra Postgres real sem tocar no banco de dev |

**Premissas e convenções (decididas nesta feature e reutilizadas pelas próximas):**
- **Convenção de seeding:**
  - Contas e dados de base vêm do `prisma/seed.ts`, com upsert por chave natural.
  - Dados específicos de teste são criados nos próprios testes pelos repositórios ou por builders em `apps/backend/tests/_shared/builders/`.
- **Convenção de fixtures (Static inputs):** `apps/backend/tests/_shared/fixtures/`, conforme `clean-arch/references/testing.md` §4. A F01 não precisa de fixtures.
- **Convenção de configuração de teste:**
  - `apps/backend/.env.test` (gerado pelo `init.sh`, com `DATABASE_URL` do banco `_test` e `AUTH_JWT_SECRET`).
  - O `vitest.config.ts` o carrega.
- **Convenção de mock:** dependências externas são substituídas por classes fake nomeadas ao lado do teste ou em `tests/_shared/fakes/`. A F01 não tem dependência externa.
- **Credenciais do seed** (documentadas no README), todas com senha `catraca123`:
  - **org-a:** Ana Organizadora, `ana@catraca.dev`, ORGANIZER;
  - **org-b:** Bruno Organizador, `bruno@catraca.dev`, ORGANIZER;
  - **participante:** Carla Participante, `carla@catraca.dev`, PARTICIPANT.
- **Regras de validação** (o PRD só fixa o mínimo de senha):
  - nome de 2 a 120 caracteres após trim;
  - e-mail em formato válido, até 254 caracteres, normalizado para minúsculas;
  - senha de 8 a 72 caracteres.
- **Mensagens na tela:**
  - Do PRD (prevalece sobre o design quando divergem): "E-mail já cadastrado" e "E-mail ou senha inválidos".
  - Do design: "Preencha todos os campos." e "Confira o e-mail.".
  - Premissa: "A senha precisa ter pelo menos 8 caracteres.".
- **Participante em `/organizador/*`:** vê "Área do organizador" ("Esta página é só para contas de organizador." + "Ver eventos"), conforme o design. O redirecionamento para o login do PRD §6 vale para quem não tem sessão válida.
- **Endereço inexistente em `/organizador/*`:** vê "Evento não encontrado" ("Este endereço não leva a nenhum evento seu." + "Ir para meus eventos"). É a mesma tela que a F03 usa para evento de outro organizador.
- **Redirecionamento após login/cadastro:**
  - Organizador → `/organizador/eventos`.
  - Participante → o `voltar` quando ele é um caminho interno (começa com `/` e não com `//`); caso contrário → `/`.
- **Pendência de ambiente:** `GET /` do web devolve 500 hoje (`Cannot find module '@tailwindcss/turbopack'`). Precisa ser resolvida antes das telas (ver plan, Prerequisites).

## 4. Component Overview

**Backend:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `apps/backend/prisma/schema.prisma` | Modificado | Schema | Model `User` (`@@map("users")`), enum `UserRole` |
| `apps/backend/prisma/seed.ts` | Novo | Seed idempotente | Upsert por e-mail das 3 contas; hash com `bcryptjs`; sai com código 0 |
| `apps/backend/src/domain/_shared/errors.ts` | Modificado | Erros genéricos | Categorias `NotFoundError` (404, abstrata), `UnauthenticatedError` (401, `unauthenticated`), `ForbiddenError` (403, `forbidden`), `InvalidRequestError` (422, `invalid_request`) |
| `apps/backend/src/domain/_shared/actor.ts` | Novo | Quem chama | Tipo `Actor = { id: string; role: "PARTICIPANT" \| "ORGANIZER" }` |
| `apps/backend/src/domain/_shared/access-policy.ts` | Novo | Política de acesso reutilizável | `assertOrganizer(actor?)`: sem actor lança `UnauthenticatedError`, papel diferente lança `ForbiddenError`. `assertOwnedBy(ownerId, actorId, notFound)`: lança o `notFound` recebido quando os ids diferem |
| `apps/backend/src/domain/user/user.entity.ts` | Novo | Entidade | `create()`, `restore()`, getters |
| `apps/backend/src/domain/user/name.vo.ts` | Novo | VO | 2–120 caracteres, trim |
| `apps/backend/src/domain/user/email.vo.ts` | Novo | VO | Formato, ≤254, minúsculas |
| `apps/backend/src/domain/user/password.vo.ts` | Novo | VO (texto puro) | 8–72 caracteres |
| `apps/backend/src/domain/user/hashed-password.vo.ts` | Novo | VO (hash) | `fromTrusted()` para reidratação |
| `apps/backend/src/domain/user/user-id.vo.ts` | Novo | VO | `extends Id` |
| `apps/backend/src/domain/user/user.repository.ts` | Novo | Interface | `findByEmail`, `findById`, `save` |
| `apps/backend/src/domain/user/password-hasher.gateway.ts` | Novo | Interface | `hash`, `compare` |
| `apps/backend/src/domain/user/session-token.gateway.ts` | Novo | Interface | `issue({ id, role, name })`, `verify(token)` → `Actor & { name }` ou `null` |
| `apps/backend/src/domain/user/errors.ts` | Novo | Erros | `InvalidNameError`, `InvalidEmailError`, `InvalidPasswordError` (422 `invalid_request`), `EmailAlreadyRegisteredError` (409 `email_already_registered`), `InvalidCredentialsError` (401 `invalid_credentials`) |
| `apps/backend/src/usecase/user/register-user.usecase.ts` + `.dto.ts` | Novo | Cadastro | E-mail único, hash, persiste como PARTICIPANT, emite token |
| `apps/backend/src/usecase/user/authenticate-user.usecase.ts` + `.dto.ts` | Novo | Login | Busca por e-mail, compara hash, emite token; mesmo erro para e-mail ou senha |
| `apps/backend/src/infra/repository/user/user.prisma-repository.ts` | Novo | Persistência | Implementa `UserRepository` |
| `apps/backend/src/infra/repository/user/user.in-memory-repository.ts` | Novo | In-memory | Exigido pelo `check-architecture.ts` |
| `apps/backend/src/infra/repository/user/user.mapper.ts` | Novo | Mapper | Entidade ↔ linha |
| `apps/backend/src/infra/gateway/bcrypt-password-hasher.gateway.ts` | Novo | Gateway | `bcryptjs` (custo 10) |
| `apps/backend/src/infra/gateway/jose-session-token.gateway.ts` | Novo | Gateway | Assina/verifica HS256, `exp` 7 dias |
| `apps/backend/src/infra/http/types.ts` | Modificado | Tipos | `HttpRequest.user?: Actor` (substitui `isAdmin`) |
| `apps/backend/src/infra/http/middleware/auth.ts` | Modificado | Autenticação | Lê `Authorization: Bearer`; sem header → `user` indefinido; token inválido/expirado → `UnauthenticatedError`; válido → `req.user = { id, role }` |
| `apps/backend/src/infra/http/fastify-server.ts` | Modificado | Adaptador | Recebe o autenticador e aplica antes de cada handler |
| `apps/backend/src/infra/http/error-handler.ts` | Modificado | Mapper de erro | `AppError` → `{ error: code }`; `ZodError` → 422 `invalid_request`; desconhecido → 500 `internal_error` |
| `apps/backend/src/infra/http/user/register-user.handler.ts` | Novo | Handler | zod no shape, chama o use case, 201 |
| `apps/backend/src/infra/http/user/authenticate-user.handler.ts` | Novo | Handler | zod no shape, chama o use case, 200 |
| `apps/backend/src/infra/http/user/user.routes.ts` | Novo | Rotas | `POST /api/auth/register`, `POST /api/auth/login` |
| `apps/backend/src/infra/http/index.ts` | Modificado | Rotas | Registra `userRoutes` |
| `apps/backend/src/config/env.ts` | Modificado | Env | `authJwtSecret: z.string().min(32)` |
| `apps/backend/src/main.ts` | Modificado | Composition root | Instancia repositório, gateways, use cases, handlers e autenticador |
| `apps/backend/vitest.config.ts` | Novo | Testes | Carrega `.env.test` |
| `apps/backend/tests/_shared/db.ts` | Novo | Testes | Cliente Prisma do banco `_test` e limpeza de tabelas entre testes |
| `apps/backend/package.json` | Modificado | Scripts/deps | `bcryptjs`, `jose`; `prisma.seed`; script `seed` |

**Frontend:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `apps/web/proxy.ts` | Novo | Borda | `matcher: ['/organizador/:path*']`; sem sessão válida → redireciona para `/entrar` |
| `apps/web/lib/session.ts` | Novo | Sessão (server-only) | `getSession()` lê `catraca_session`, verifica com `jose` e `AUTH_JWT_SECRET`, devolve `{ id, nome, papel } \| null` |
| `apps/web/lib/redirecionamento.ts` | Novo | Destino pós-login | `destinoAposEntrar(papel, voltar)`: organizador → `/organizador/eventos`; participante → `voltar` interno ou `/` |
| `apps/web/lib/backend.ts` | Modificado | Cliente do backend | `backendPost(path, body)` com `BACKEND_INTERNAL_URL` (remove o hello) |
| `apps/web/app/api/auth/register/route.ts` | Novo | BFF | `{ nome, email, senha }` → backend; grava cookie; devolve `{ destino }` ou `{ erro }` |
| `apps/web/app/api/auth/login/route.ts` | Novo | BFF | Idem para login |
| `apps/web/app/api/auth/logout/route.ts` | Novo | BFF | Apaga o cookie; redireciona para `/` |
| `apps/web/app/layout.tsx` | Modificado | Layout raiz | `lang="pt-BR"`, BarraTopo com a sessão do servidor, botão Sair chama o logout |
| `apps/web/app/page.tsx` | Modificado | Vitrine (casca) | Remove o hello; estado vazio da vitrine até a F02 |
| `apps/web/app/entrar/page.tsx` | Novo | Entrar | `LayoutConta` + `FormularioConta`; lê `voltar` |
| `apps/web/app/criar-conta/page.tsx` | Novo | Criar conta | `LayoutConta` + `FormularioConta criando`; lê `voltar` |
| `apps/web/app/organizador/layout.tsx` | Novo | Gate de papel | Participante → `MensagemAcesso` "Área do organizador"; organizador → renderiza filhos |
| `apps/web/app/organizador/not-found.tsx` | Novo | Inexistente | `MensagemAcesso` "Evento não encontrado" com link "Ir para meus eventos" |
| `apps/web/app/organizador/eventos/page.tsx` | Novo | Meus eventos (casca) | Título "Meus eventos" + `EstadoVazio`; substituída pela F03 |
| `apps/web/components/*.tsx` | Novo | Primitivos | Porta tipada de `docs/design-system/components/`: `Logo`, `Link`, `Botao`, `CampoTexto`, `FormularioConta`, `LayoutConta`, `BarraTopo`, `MensagemAcesso`, `IlustracaoAcessoNegado`, `IlustracaoEntrada`, `EstadoVazio` |
| `apps/web/app/globals.css` | Modificado | Tokens | `@theme inline` com os tokens de `catraca-tokens.html`; nada de estilos de componente |
| `apps/web/package.json` | Modificado | Deps | `jose` |

**Scripts e config:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `scripts/resolve-env.sh` | Modificado | Env | Gera `AUTH_JWT_SECRET` uma vez e o reutiliza; define o nome do banco `_test` |
| `scripts/init.sh` | Modificado | Bring-up | Escreve o segredo nos dois `.env`; cria e migra o banco `_test` e escreve `.env.test`; roda o seed após o `migrate deploy` |
| `scripts/stop.sh` | Modificado | Limpeza | `--clean` apaga também o banco `_test` |
| `apps/backend/.env.example`, `apps/web/.env.example` | Modificado | Exemplo | `AUTH_JWT_SECRET` |
| `README.md` | Modificado | Docs | Credenciais do seed |

**Database:**

| Arquivo de Migration | Tabelas Afetadas | Operação | Notas |
|---|---|---|---|
| `apps/backend/prisma/migrations/<ts>_create_users/migration.sql` | `users` | CREATE | Gerada com `./scripts/migrate-dev.sh -- --name create_users` |

## 5. API Contracts

### Endpoint: Cadastro de Participante
- **Method:** POST
- **Path:** `/api/auth/register`
- **Authentication:** nenhuma

**Request:**

| Field | Type | Required | Validation | Description |
|---|---|---|---|---|
| `name` | `string` | Sim | 2–120 caracteres após trim | Nome do participante |
| `email` | `string` | Sim | e-mail válido, ≤254 | Normalizado para minúsculas |
| `password` | `string` | Sim | 8–72 caracteres | Senha em texto puro |

**Exemplo de Request:**
```json
{ "name": "Nova Conta", "email": "nova.conta@example.com", "password": "senha1234" }
```

**Response (Sucesso - 201):**

| Field | Type | Description |
|---|---|---|
| `user.id` | `string` | UUID da conta |
| `user.name` | `string` | Nome |
| `user.email` | `string` | E-mail normalizado |
| `user.role` | `string` | Sempre `"PARTICIPANT"` |
| `token` | `string` | JWT; o BFF o grava no cookie `catraca_session` |

**Exemplo de Response:**
```json
{ "user": { "id": "9b1c…", "name": "Nova Conta", "email": "nova.conta@example.com", "role": "PARTICIPANT" }, "token": "eyJhbGciOi…" }
```

**Error Codes:**

| Code | HTTP Status | Description |
|---|---|---|
| `invalid_request` | 422 | Campo faltando, nome/e-mail/senha fora das regras |
| `email_already_registered` | 409 | Já existe conta com o e-mail |

### Endpoint: Login
- **Method:** POST
- **Path:** `/api/auth/login`
- **Authentication:** nenhuma

**Request:**

| Field | Type | Required | Validation | Description |
|---|---|---|---|---|
| `email` | `string` | Sim | string não vazia | Comparado em minúsculas |
| `password` | `string` | Sim | string não vazia | |

**Exemplo de Request:**
```json
{ "email": "carla@catraca.dev", "password": "catraca123" }
```

**Response (Sucesso - 200):** mesmo formato do cadastro. O `role` vale `"PARTICIPANT"` ou `"ORGANIZER"` conforme a conta.

**Error Codes:**

| Code | HTTP Status | Description |
|---|---|---|
| `invalid_request` | 422 | Campo faltando ou de tipo errado |
| `invalid_credentials` | 401 | E-mail inexistente ou senha errada; mesma resposta nos dois casos |

### Rotas protegidas (convenção para as próximas features)
- Header `Authorization: Bearer <token>`. O BFF do Next lê o cookie e repassa o token.
- Token ausente em rota que exige ator → o use case recebe `actor` indefinido → 401 `{ "error": "unauthenticated" }`.
- Token inválido ou expirado → 401 `{ "error": "unauthenticated" }` já no middleware.
- Papel errado → 403 `{ "error": "forbidden" }`.
- Recurso de outro dono → mesmo 404 e mesmo corpo do recurso inexistente (código definido pela feature dona, ex.: F03).

### BFF (Next.js, consumido só pelas páginas da F01)

| Rota | Entrada | Sucesso | Erro |
|---|---|---|---|
| `POST /api/auth/register` | `{ nome, email, senha, voltar? }` | 200 `{ destino }` + `Set-Cookie: catraca_session` | 409/422 `{ erro: "E-mail já cadastrado" \| "Confira os dados." }` |
| `POST /api/auth/login` | `{ email, senha, voltar? }` | 200 `{ destino }` + `Set-Cookie` | 401 `{ erro: "E-mail ou senha inválidos" }` |
| `POST /api/auth/logout` | — | 303 para `/` + cookie expirado | — |

Cookie: `catraca_session`, `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age` de 7 dias, `Secure` fora de desenvolvimento.

## 6. Data Model

**Tabela: `users`**

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `uuid` | Não | `gen_random_uuid()` | Chave primária |
| `name` | `varchar(120)` | Não | - | |
| `email` | `varchar(254)` | Não | - | Minúsculas |
| `password_hash` | `varchar(100)` | Não | - | Hash bcrypt |
| `role` | `"UserRole"` | Não | - | `PARTICIPANT` ou `ORGANIZER` |
| `created_at` | `timestamptz` | Não | `NOW()` | |

**Índices:**

| Nome do Índice | Colunas | Tipo | Propósito |
|---|---|---|---|
| `uq_users_email` | `email` | btree unique | Unicidade e lookup do login |

**Constraints:**

| Constraint | Tipo | Definição | Propósito |
|---|---|---|---|
| `pk_users` | PRIMARY KEY | `id` | Identificador |
| `uq_users_email` | UNIQUE | `email` | E-mail nunca se repete; base do upsert do seed |

**Exemplo de Migration:**
```sql
CREATE TYPE "UserRole" AS ENUM ('PARTICIPANT', 'ORGANIZER');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role "UserRole" NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email UNIQUE (email)
);
```

## 7. Testing Strategy

**Estrutura de Arquivos de Teste (backend):**

| Arquivo de Teste | Tipo de Teste | Alvo | Meta de Cobertura |
|---|---|---|---|
| `src/domain/user/email.vo.spec.ts` | Unit | `Email` | Formatos válidos/inválidos, normalização |
| `src/domain/user/password.vo.spec.ts` | Unit | `Password` | Limites 8 e 72 |
| `src/domain/user/name.vo.spec.ts` | Unit | `Name` | Limites 2 e 120, trim |
| `src/domain/_shared/access-policy.spec.ts` | Unit | `assertOrganizer`, `assertOwnedBy` | Todos os ramos |
| `src/usecase/user/register-user.usecase.spec.ts` | Unit | `RegisterUserUseCase` | Sucesso e e-mail duplicado, com `UserInMemoryRepository` e fakes nomeados `FakePasswordHasher` / `FakeSessionTokens` |
| `src/usecase/user/authenticate-user.usecase.spec.ts` | Unit | `AuthenticateUserUseCase` | Participante, organizador, senha errada, e-mail inexistente |
| `src/infra/http/error-handler.spec.ts` | Unit | `toHttpResponse` | `{ error }` por categoria; mesma resposta para o mesmo `NotFoundError` |
| `src/infra/http/middleware/auth.spec.ts` | Unit | Autenticador | Sem header, token válido, token inválido |
| `src/infra/gateway/jose-session-token.gateway.spec.ts` | Unit | Gateway JWT | Emite e verifica; rejeita assinatura errada e expirado |
| `src/infra/repository/user/user.prisma-repository.integration.spec.ts` | Integration | Repositório Prisma | Banco `_test` |
| `src/infra/http/user/user.routes.integration.spec.ts` | Integration | Rotas de auth | `buildFastifyServer(...).inject` contra o banco `_test` |
| `prisma/seed.integration.spec.ts` | Integration | Seed | Duas execuções seguidas; contagem por papel; login das 3 contas |

**Funções de teste:**

| Função de Teste | Descrição | Asserções |
|---|---|---|
| `registers participant with hashed password` | Cadastro válido | Persistido como PARTICIPANT; hash diferente da senha |
| `rejects duplicated email` | E-mail existente | `EmailAlreadyRegisteredError`; nenhuma conta nova |
| `authenticates participant and organizer` | Login das contas | `role` correto; token emitido |
| `uses the same error for wrong password and unknown email` | Credenciais erradas | Mesma classe `InvalidCredentialsError` |
| `assertOrganizer rejects missing actor` | Sem ator | `UnauthenticatedError` |
| `assertOrganizer rejects participant` | Papel errado | `ForbiddenError` |
| `assertOwnedBy throws the given not-found error` | Dono diferente | Lança exatamente a instância recebida |
| `maps not-found identically for missing and foreign resources` | `toHttpResponse` | Status e corpo iguais |
| `auth middleware rejects tampered token` | Assinatura errada | `UnauthenticatedError` |
| `seed is idempotent` | Duas execuções | 2 ORGANIZER + 1 PARTICIPANT; sem erro |

**Testes de frontend** (via skill `playwright-cli`, sem pasta `e2e/`, só fluxos críticos):
- Cadastro → logado na vitrine com a BarraTopo mostrando o nome.
- Login com credenciais erradas → "E-mail ou senha inválidos".
- Participante em `/organizador/eventos` → "Área do organizador".
- Organizador em `/organizador/eventos` → "Meus eventos".
- `?voltar=` externo → termina em `/`.
