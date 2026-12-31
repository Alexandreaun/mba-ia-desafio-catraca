# Spec: F01. Autenticação e Controle de Acesso

## 1. Technical Overview

**O quê:** Cadastro de participante, login unificado (participante/organizador), sessão via JWT em cookie httpOnly, middleware de autenticação e de controle de acesso por papel no backend, verificação de sessão espelhada no Next.js (segredo compartilhado), e uma seed idempotente de 2 organizadores + 1 participante.

**Por quê:** É a Foundation feature do projeto — toda feature subsequente (F03, F05, F06, F07) depende dela para saber quem está logado e se pode operar a área de organizador. Sem ela não há como distinguir participante de organizador nem proteger `/organizador/*`.

**Escopo:**
- **Incluído:** cadastro de participante; login único por e-mail/senha; emissão e verificação de JWT; middleware de sessão e de papel no backend; verificação de sessão no Next.js (middleware + leitura em Server Components); páginas Entrar, Criar conta e o estado "Acesso negado" da área do organizador; seed idempotente.
- **Excluído desta feature (fica para quem a consome):** a filtragem "o organizador só vê os próprios eventos" na listagem real de eventos é dado de F03 (Gestão de Eventos) — F01 entrega o portão de papel (`role === ORGANIZER`) e a convenção genérica de ocultar recurso de outro dono; a aplicação dessa convenção a um Evento de verdade é trabalho de F03, que consome este mecanismo.

## 2. Architecture Impact

**Componentes afetados:**
- `apps/backend/prisma/schema.prisma` — novo model `User` + enum `UserRole`
- `apps/backend/prisma/seed.ts` — novo script de seed
- `apps/backend/src/domain/user/` — novo (entity, VOs, repository, gateways, errors)
- `apps/backend/src/domain/_shared/errors.ts` — adiciona `NotFoundError`, `UnauthenticatedError`, `ForbiddenError`
- `apps/backend/src/usecase/user/` — novo (`register-user`, `authenticate-user`)
- `apps/backend/src/infra/repository/user/` — novo
- `apps/backend/src/infra/gateway/` — novo (`bcrypt-password-hasher.gateway.ts`, `jose-session-token.gateway.ts`)
- `apps/backend/src/infra/http/middleware/auth.ts` — reescrito (decodifica o JWT do header `Authorization`)
- `apps/backend/src/infra/http/middleware/require-role.ts` — novo (portão de papel, consumido por F03/F06/F07)
- `apps/backend/src/infra/http/user/` — novo (handlers + routes de `register`/`login`)
- `apps/backend/src/config/env.ts` — adiciona `AUTH_JWT_SECRET`
- `apps/web/lib/session.ts` — novo (decodifica o JWT do cookie, mesmo segredo)
- `apps/web/middleware.ts` — novo (protege `/organizador/*`; redireciona não-logados para `/entrar`)
- `apps/web/app/api/auth/register/route.ts`, `apps/web/app/api/auth/login/route.ts`, `apps/web/app/api/auth/logout/route.ts` — novo (BFF: fala com o backend, seta/apaga o cookie)
- `apps/web/app/entrar/page.tsx`, `apps/web/app/criar-conta/page.tsx` — novo
- `apps/web/app/organizador/layout.tsx`, `apps/web/app/organizador/not-found.tsx` — novo (gate de papel + tela "Acesso negado")
- `apps/web/components/` — novo (porta dos primitivos do design system: `FormularioConta`, `LayoutConta`, `BarraTopo`, `MensagemAcesso`, etc. de `docs/design-system/components/`)
- `scripts/resolve-env.sh`, `scripts/init.sh` — editados para escrever `AUTH_JWT_SECRET` idêntico em `apps/backend/.env` e `apps/web/.env.local`
- `apps/backend/.env.example`, `apps/web/.env.example` — adiciona `AUTH_JWT_SECRET`

**Diagrama:**

```mermaid
graph TD
    A[Participante ou Organizador] --> B["/entrar (Server Component)"]
    B --> C["POST /api/auth/login (Route Handler do Next.js)"]
    C --> D["Backend: POST /api/auth/login"]
    D --> E[AuthenticateUserUseCase]
    E --> F[UserRepository]
    E --> G[PasswordHasherGateway]
    E --> H[SessionTokenGateway]
    F --> I[("Postgres: users")]
    D --> C
    C --> J["Set-Cookie: catraca_session (httpOnly)"]
    K["/organizador/* (middleware.ts)"] --> L["decodifica o JWT (segredo compartilhado)"]
    L --> M["permite, redireciona para /entrar, ou renderiza Acesso negado"]
```

## 3. Technical Decisions

| Decisão | Abordagem Escolhida | Alternativa Considerada | Trade-off |
|---|---|---|---|
| Mecanismo de sessão | JWT assinado (HS256, lib `jose`) em cookie httpOnly no domínio do Next.js | Sessão opaca persistida em tabela no banco | Sem tabela extra nem consulta ao banco a cada request; logout não revoga o token antes de expirar — aceitável dado o escopo do desafio |
| Verificação de sessão no Next.js | `AUTH_JWT_SECRET` compartilhado; o Next.js decodifica o JWT localmente (middleware + Server Components) | Endpoint `GET /api/me` no backend chamado a cada página | Sem round-trip de rede por página renderizada no servidor; exige manter o mesmo segredo nos dois `.env` |
| Hash de senha | `bcryptjs` | `argon2` | Implementação pura em JS, sem binding nativo a compilar |
| Modelo de conta | Uma tabela `User` com `role: PARTICIPANT \| ORGANIZER` | Tabelas `Participant` e `Organizer` separadas | Login único consulta uma única tabela por e-mail; bate com a seed (2 organizadores + 1 participante na mesma tabela) |
| Ocultar recurso de outro dono | A feature dona do recurso reutiliza a própria `NotFoundError` tanto para "não existe" quanto para "existe mas não é meu" | `ForbiddenError` dedicada com status/código iguais aos de `NotFoundError` | Resposta byte-idêntica garantida por construção (mesma classe), sem risco de as duas mensagens divergirem no futuro |

## 4. Component Overview

**Backend:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `src/domain/user/user.entity.ts` | Novo | Entidade de conta | `create()` (cadastro), `restore()`, getters; sem setters |
| `src/domain/user/name.vo.ts` | Novo | VO de nome | Valida 2–120 caracteres, trim |
| `src/domain/user/email.vo.ts` | Novo | VO de e-mail | Valida formato, normaliza para minúsculas |
| `src/domain/user/hashed-password.vo.ts` | Novo | VO de senha já hasheada | Envelopa o hash; `fromTrusted()` para rehidratação |
| `src/domain/user/password.vo.ts` | Novo | VO de senha em texto puro (pré-hash) | Valida 8–72 caracteres antes do hashing |
| `src/domain/user/user-id.vo.ts` | Novo | VO de ID | `extends Id` |
| `src/domain/user/user.repository.ts` | Novo | Interface (escrita) | `findById`, `findByEmail`, `save` |
| `src/domain/user/password-hasher.gateway.ts` | Novo | Interface | `hash(plain)`, `compare(plain, hash)` |
| `src/domain/user/session-token.gateway.ts` | Novo | Interface | `issue(userId, role)`, `verify(token)` |
| `src/domain/user/errors.ts` | Novo | Erros do domínio | `InvalidNameError`, `InvalidEmailError`, `InvalidPasswordError`, `EmailAlreadyRegisteredError`, `InvalidCredentialsError` |
| `src/domain/_shared/errors.ts` | Modificado | Erros genéricos | Adiciona `NotFoundError` (404), `UnauthenticatedError` (401), `ForbiddenError` (403) |
| `src/usecase/user/register-user.usecase.ts` + `.dto.ts` | Novo | Cadastro | Verifica e-mail único, hasheia senha, persiste, emite token |
| `src/usecase/user/authenticate-user.usecase.ts` + `.dto.ts` | Novo | Login | Busca por e-mail, compara hash, emite token; erro genérico se falhar |
| `src/infra/repository/user/user.prisma-repository.ts` | Novo | Implementação Prisma | Mapeia `User` ↔ linha `users` |
| `src/infra/repository/user/user.in-memory-repository.ts` | Novo | Fake para testes | Mesma interface, em memória |
| `src/infra/repository/user/user.mapper.ts` | Novo | Mapper | Entity ↔ linha Prisma |
| `src/infra/gateway/bcrypt-password-hasher.gateway.ts` | Novo | Implementação | `bcryptjs.hash`/`compare` |
| `src/infra/gateway/jose-session-token.gateway.ts` | Novo | Implementação | Assina/verifica JWT HS256 com `jose` |
| `src/infra/http/middleware/auth.ts` | Modificado | Extrai sessão | Lê `Authorization: Bearer`, verifica via `SessionTokenGateway`, popula `req.user: { id, role }` |
| `src/infra/http/middleware/require-role.ts` | Novo | Portão de papel | `requireRole(role)` — lança `UnauthenticatedError`/`ForbiddenError` antes do handler interno |
| `src/infra/http/user/register-user.handler.ts` | Novo | Handler | Valida shape (zod), chama o use case, mapeia erro |
| `src/infra/http/user/authenticate-user.handler.ts` | Novo | Handler | Idem, para login |
| `src/infra/http/user/user.routes.ts` | Novo | Rotas | `POST /api/auth/register`, `POST /api/auth/login` |
| `src/config/env.ts` | Modificado | Env | Adiciona `authJwtSecret: z.string().min(32)` |
| `src/main.ts` | Modificado | Composition root | Instancia e injeta as novas peças |

**Frontend:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `apps/web/lib/session.ts` | Novo | Decodifica a sessão | Lê o cookie `catraca_session`, verifica o JWT com `jose` e o mesmo segredo, retorna `{ id, nome, role } \| null` |
| `apps/web/middleware.ts` | Novo | Edge middleware | Em `/organizador/*`: sem sessão → redireciona para `/entrar`; sessão com `role !== ORGANIZER` → deixa passar para o `layout.tsx` tratar (ele decide render de Acesso negado) |
| `apps/web/app/organizador/layout.tsx` | Novo | Gate de papel + shell | Lê a sessão; se `role !== ORGANIZER`, chama `notFound()` (ou Acesso negado dedicado) |
| `apps/web/app/organizador/not-found.tsx` | Novo | Tela "Acesso negado" | Usa `MensagemAcesso`/`IlustracaoAcessoNegado` do design system |
| `apps/web/app/entrar/page.tsx` | Novo | Página Entrar | Usa `LayoutConta` + `FormularioConta` (estado padrão/compra/erro) |
| `apps/web/app/criar-conta/page.tsx` | Novo | Página Criar conta | Usa `LayoutConta` + `FormularioConta criando` |
| `apps/web/app/api/auth/register/route.ts` | Novo | BFF | Traduz `{nome,email,senha}` → `{name,email,password}`, chama o backend, seta o cookie |
| `apps/web/app/api/auth/login/route.ts` | Novo | BFF | Idem para login |
| `apps/web/app/api/auth/logout/route.ts` | Novo | BFF | Apaga o cookie `catraca_session`; sem chamada ao backend |
| `apps/web/components/*.tsx` | Novo | Porta dos primitivos | Cópia tipada dos `.jsx` de `docs/design-system/components/` usados por esta feature (`FormularioConta`, `LayoutConta`, `CampoTexto`, `Botao`, `BarraTopo`, `MensagemAcesso`, `IlustracaoAcessoNegado`, `IlustracaoEntrada`, `Logo`, `Link`) |
| `apps/web/app/globals.css` | Modificado | Tokens | Importa as variáveis de `docs/design-system/tokens/catraca-tokens.html` via `@theme inline`, conforme `AGENTS.md` |

**Database:**

| Arquivo de Migration | Tabelas Afetadas | Operação | Notas |
|---|---|---|---|
| `prisma/migrations/<ts>_create_users/migration.sql` | `users` | CREATE | Gerada por `prisma migrate dev` a partir do schema abaixo |

## 5. API Contracts

### Endpoint: Cadastro de Participante
- **Method:** POST
- **Path:** `/api/auth/register`
- **Authentication:** nenhuma (endpoint anônimo)

**Request:**

| Field | Type | Required | Validation | Description |
|---|---|---|---|---|
| `name` | `string` | Sim | 2–120 caracteres, trim | Nome do participante |
| `email` | `string` | Sim | formato de e-mail válido | Normalizado para minúsculas |
| `password` | `string` | Sim | 8–72 caracteres | Senha em texto puro (hasheada no backend) |

**Exemplo de Request:**
```json
{ "name": "Ana Souza", "email": "ana@example.com", "password": "senha1234" }
```

**Response (Sucesso - 201):**

| Field | Type | Description |
|---|---|---|
| `user.id` | `string` | ID da conta criada |
| `user.name` | `string` | Nome |
| `user.email` | `string` | E-mail normalizado |
| `user.role` | `string` | Sempre `"PARTICIPANT"` neste endpoint |
| `token` | `string` | JWT assinado; o chamador (Route Handler do Next.js) o grava no cookie `catraca_session` |

**Exemplo de Response:**
```json
{ "user": { "id": "a1b2...", "name": "Ana Souza", "email": "ana@example.com", "role": "PARTICIPANT" }, "token": "eyJhbGciOi..." }
```

**Error Codes:**

| Code | HTTP Status | Description |
|---|---|---|
| `invalid_request` | 422 | Corpo com formato inválido (nome/e-mail/senha fora dos limites) |
| `email_already_registered` | 409 | Já existe conta com este e-mail |

### Endpoint: Login
- **Method:** POST
- **Path:** `/api/auth/login`
- **Authentication:** nenhuma (endpoint anônimo)

**Request:**

| Field | Type | Required | Validation | Description |
|---|---|---|---|---|
| `email` | `string` | Sim | formato de e-mail válido | |
| `password` | `string` | Sim | não vazia | |

**Exemplo de Request:**
```json
{ "email": "ana@example.com", "password": "senha1234" }
```

**Response (Sucesso - 200):** mesmo formato de `register` (`user` + `token`), com `role` podendo ser `"PARTICIPANT"` ou `"ORGANIZER"` conforme a conta.

**Error Codes:**

| Code | HTTP Status | Description |
|---|---|---|
| `invalid_request` | 422 | Corpo com formato inválido |
| `invalid_credentials` | 401 | E-mail não encontrado ou senha incorreta — mensagem genérica, nunca indica qual campo errou |

Nota: erros são strings em minúsculas (`{"error": "invalid_credentials"}`), seguindo o mesmo vocabulário já fixado pela API de parceiros (F05) para manter consistência entre os endpoints do projeto.

## 6. Data Model

**Tabela: `users`**

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `uuid` | Não | `gen_random_uuid()` | Chave primária |
| `name` | `varchar(120)` | Não | - | |
| `email` | `varchar(254)` | Não | - | Normalizado para minúsculas antes de salvar |
| `password_hash` | `varchar(100)` | Não | - | Hash bcrypt |
| `role` | `"UserRole"` (enum: `PARTICIPANT`, `ORGANIZER`) | Não | - | |
| `created_at` | `timestamptz` | Não | `NOW()` | |

**Índices:**

| Nome do Índice | Colunas | Tipo | Propósito |
|---|---|---|---|
| `uq_users_email` | `email` | btree unique | Unicidade de e-mail; lookup no login |

**Constraints:**

| Constraint | Tipo | Definição | Propósito |
|---|---|---|---|
| `pk_users` | PRIMARY KEY | `id` | Identificador único |
| `uq_users_email` | UNIQUE | `email` | E-mail nunca se repete (AC1/AC2) |

**Exemplo de Migration:**
```sql
CREATE TYPE "UserRole" AS ENUM ('PARTICIPANT', 'ORGANIZER');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role "UserRole" NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 7. Testing Strategy

**Estrutura de Arquivos de Teste (backend):**

| Arquivo de Teste | Tipo de Teste | Alvo | Meta de Cobertura |
|---|---|---|---|
| `src/domain/user/email.vo.spec.ts` | Unit | `Email` | Formatos válidos/inválidos, normalização |
| `src/domain/user/password.vo.spec.ts` | Unit | `Password` | Limites 8–72 |
| `src/usecase/user/register-user.usecase.spec.ts` | Unit | `RegisterUserUseCase` | Sucesso, e-mail duplicado, com `UserInMemoryRepository` e um `PasswordHasherGateway` fake |
| `src/usecase/user/authenticate-user.usecase.spec.ts` | Unit | `AuthenticateUserUseCase` | Sucesso (participante e organizador), senha errada, e-mail inexistente |
| `src/infra/http/middleware/require-role.spec.ts` | Unit | `requireRole` | Papel correto passa; papel errado lança `ForbiddenError`; sem sessão lança `UnauthenticatedError` |
| `src/infra/http/error-handler.spec.ts` | Unit | `toHttpResponse` | `NotFoundError` reutilizada para "não existe" e "não é meu" produz corpo/status idênticos |
| `src/infra/http/user/*.integration.spec.ts` | Integration | Rotas `/api/auth/register` e `/api/auth/login` | Via `buildFastifyServer(...).inject(...)`, contra `catraca_test` |
| `prisma/seed.spec.ts` ou equivalente | Integration | Script de seed | Rodar a função de seed duas vezes seguidas contra `catraca_test`; contar linhas de `users` |

**Funções de teste (arquivos principais):**

| Função de Teste | Descrição | Asserções |
|---|---|---|
| `test_register_success` | Cadastro com dados válidos e e-mail inédito | Conta persistida com `role: PARTICIPANT`; senha salva como hash, nunca em texto puro |
| `test_register_duplicate_email` | Cadastro com e-mail já existente | Lança `EmailAlreadyRegisteredError`; nenhuma conta nova persistida |
| `test_authenticate_participant_success` | Login da conta de participante semeada | Token emitido; `role` retornado é `PARTICIPANT` |
| `test_authenticate_organizer_success` | Login de uma conta de organizador semeada | Token emitido; `role` retornado é `ORGANIZER` |
| `test_authenticate_wrong_password` | Senha incorreta para e-mail existente | Lança `InvalidCredentialsError`, mesma classe usada para e-mail inexistente |
| `test_authenticate_unknown_email` | E-mail que não existe | Lança a mesma `InvalidCredentialsError` de senha incorreta |
| `test_require_role_allows_matching_role` | Sessão com o papel exigido | Handler interno é chamado; nenhum erro lançado |
| `test_require_role_blocks_wrong_role` | Sessão com papel diferente do exigido | Lança `ForbiddenError`; handler interno não é chamado |
| `test_require_role_blocks_missing_session` | Nenhuma sessão apresentada | Lança `UnauthenticatedError`, distinto de `ForbiddenError` |
| `test_not_found_response_is_identical_for_hidden_ownership` | `toHttpResponse` para dois casos de `NotFoundError` (inexistente vs. não é meu) | Status e corpo da resposta são byte-idênticos |

**Testes de frontend (Playwright via skill `playwright-cli`, conforme `AGENTS.md` — sem pasta `e2e/` dedicada, só os fluxos críticos):**
- Cadastro → sessão iniciada → redirecionado para a vitrine
- Login com credenciais erradas → mensagem genérica exibida
- Participante tentando acessar `/organizador/eventos` → tela "Acesso negado"
- Organizador logado acessando `/organizador/eventos` → acesso permitido (sem a tela de negado)

**Cenários E2E (cross-stack, exercitados via Playwright):**
- Cadastro completo pelo navegador → ingresso comprado depois com a mesma sessão (prepara terreno para F04, mas o fluxo de sessão é testado aqui)
- Seed rodada duas vezes → login com as mesmas 3 contas continua funcionando
