# Spec: F03. Gestão de Eventos pelo Organizador

## 1. Technical Overview

**O quê:** O organizador dono gerencia o ciclo de vida do evento: cria em rascunho, edita, publica e cancela.
- A edição não deixa a lotação ficar abaixo das vagas ocupadas. O preço novo vale só para as compras seguintes.
- O cancelamento é irreversível. Na mesma transação, os ingressos confirmados passam a estornados e os pendentes a cancelados.
- A F03 entrega o schema de `events` e de `tickets` e um agregado `Ticket` mínimo.
- A F03 entrega também duas peças que as features seguintes consomem:
  - a consulta do catálogo de eventos à venda (F02, F04, F05);
  - o use case de liquidação do pagamento, que ignora respostas tardias do gateway (F04, F05).
- Telas: "Meus eventos", "Criar evento" e "Gestão do evento" (cabeçalho, ações, edição, confirmação de cancelamento, avisos e ocupação).

**Por quê:** Todas as features seguintes dependem do evento: F02, F04, F05, F06 e F07 consomem o `Provides` da F03 (PRD §8).
- A F03 é a primeira feature que precisa de ingressos para verificar as próprias regras: a lotação mínima, o preço pago congelado e a cascata do cancelamento.
- Por isso ela já entrega a tabela `tickets` no formato que a F04 precisa. Aplica-se o Preparation Pattern: a F04 só acrescenta a compra.
- A F03 também fixa a convenção de concorrência por evento (lock na linha do evento), que a compra da F04 reaproveita.

**Escopo:**
- **Incluído:**
  - CRUD do evento pelo dono: criar em rascunho, listar os próprios eventos, detalhar, editar, publicar e cancelar.
  - Validações:
    - início no futuro ao criar, ao editar e ao publicar;
    - lotação inteira de no mínimo 1 e nunca abaixo das vagas ocupadas;
    - preço maior que zero.
  - Evento cancelado bloqueia edição, publicação e novo cancelamento.
  - Cascata síncrona do cancelamento sobre os ingressos, numa única transação.
  - Schema de `tickets` completo (campos do `Provides` de F04/F05) e agregado `Ticket` com a liquidação protegida contra respostas tardias.
  - `SettleTicketPaymentUseCase`, consumido por F04 e F05 quando o gateway responde.
  - Catálogo de eventos à venda (`ListOnSaleEventsUseCase`, `GetOnSaleEventUseCase`), consumido por F02, F04 e F05.
  - Vagas ocupadas (pendentes + confirmados) e vagas disponíveis (lotação − ocupadas; 0 se cancelado) na listagem, na gestão e no catálogo.
  - Isolamento por dono: evento de outro organizador responde igual a inexistente. Usa o `assertOwnedBy` entregue pela F01.
  - Lock da linha do evento (`findByIdForUpdate`) em toda operação que lê a ocupação antes de decidir.
  - Telas:
    - `/organizador/eventos` (substitui a casca da F01);
    - `/organizador/eventos/novo`;
    - `/organizador/eventos/[id]`, com modo de edição e confirmação de cancelamento.
  - Builders de teste para eventos e ingressos.
- **Excluído:**
  - Compra de ingresso, geração de código e gateway simulado (F04).
  - Rotas da vitrine (F02) e da API de parceiros (F05), que consomem o catálogo entregue aqui.
  - Check-in (F06) e os seis números do painel e da receita (F07). A gestão reserva o espaço do painel e do check-in no layout, mas só mostra a ocupação.

**Contratos de entrada (Consumes):**
- F01:
  - `req.user: Actor` no backend;
  - `assertOrganizer` e `assertOwnedBy` (`apps/backend/src/domain/access/actor.vo.ts`);
  - `getSession()` e o gate de papel em `apps/web/app/organizador/layout.tsx`;
  - a tela `organizador/not-found.tsx` ("Evento não encontrado").

**Contratos de saída (Provides):**
- Dados do evento: `id`, `name`, `startsAt`, `venue`, `capacity`, `priceCents`, `status` (`DRAFT` | `PUBLISHED` | `CANCELLED`), `occupiedSeats`, `availableSeats`. Consumidores: F02, F04, F05, F06, F07.
- `EventRepository.findByIdForUpdate(id)`: lock da linha do evento dentro do `UnitOfWork`; a compra da F04 usa o mesmo método.
- `TicketRepository` e o schema `tickets`:
  - campos `id`, `eventId`, `code`, `status`, `pricePaidCents`, `participantId | buyerEmail`, `checkedIn`;
  - F04 e F05 acrescentam `create`, F06 acrescenta o check-in.
- `SettleTicketPaymentUseCase.execute({ ticketId, approved })` → `{ status, applied }`.
- `ListOnSaleEventsUseCase.execute()` → `OnSaleEvent[]` e `GetOnSaleEventUseCase.execute({ eventId })` → `OnSaleEvent | null`.
- Componentes portados: `SituacaoEvento`, `BarraOcupacao`, `CabecalhoGestao`, `Cartaz`, `PreviaEvento`, `Aviso`. F02 e F07 os reaproveitam.

## 2. Architecture Impact

**Componentes afetados:**
- `apps/backend/prisma/schema.prisma`: models `Event` e `Ticket` + enums `EventStatus` e `TicketStatus`.
- `apps/backend/prisma/migrations/<ts>_create_events_and_tickets/`: nova migration.
- `apps/backend/src/domain/event/`: entidade, VOs, repositório, queries, gateway de relógio, erros.
- `apps/backend/src/domain/ticket/`: entidade, repositório, erros.
- `apps/backend/src/usecase/event/`: criar, editar, publicar, cancelar, listar do organizador, detalhar, catálogo.
- `apps/backend/src/usecase/ticket/`: liquidar pagamento.
- `apps/backend/src/infra/repository/event/`, `infra/repository/ticket/`, `infra/queries/event/`: Prisma + in-memory + mapper.
- `apps/backend/src/infra/persistence/prisma-unit-of-work.ts`: novo.
- `apps/backend/src/infra/gateway/system-clock.gateway.ts`: novo.
- `apps/backend/src/infra/http/event/`: handlers e rotas do organizador.
- `apps/backend/src/main.ts`, `src/infra/http/index.ts`: modificados.
- `apps/backend/tests/_shared/`: builders, fakes, `db.ts`.
- `apps/web/lib/`: cliente autenticado do backend, fuso, formatação, preço, validação do evento.
- `apps/web/app/organizador/eventos/`: lista, novo, `[id]`, actions.
- `apps/web/components/`: componentes do organizador portados do design system.

**Diagrama:**

```mermaid
graph TD
    A[Organizador] --> B["/organizador/eventos/* (Server Components)"]
    B --> C["actions.ts (Server Actions)"]
    B --> D["lib/backend.ts (Bearer do cookie catraca_session)"]
    C --> D
    D --> E["Backend: /api/organizer/events/*"]
    E --> F["Handlers (zod)"]
    F --> G["Use cases de evento (assertOrganizer, assertOwnedBy)"]
    G --> H["UnitOfWork (PrismaUnitOfWork)"]
    G --> I["EventRepository (findByIdForUpdate)"]
    G --> J["TicketRepository (cascata e ocupação)"]
    G --> K[EventQueries]
    I --> L[("Postgres: events")]
    J --> M[("Postgres: tickets")]
    K --> L
    K --> M
    N["F02, F04, F05 (futuras)"] --> O["ListOnSaleEvents e GetOnSaleEvent"]
    O --> K
    P["F04, F05: resposta do gateway (futuras)"] --> Q[SettleTicketPaymentUseCase]
    Q --> J
```

## 3. Technical Decisions

| Decisão | Abordagem Escolhida | Alternativa Considerada | Trade-off |
|---|---|---|---|
| Dono do schema de ingressos | A F03 cria `tickets` completo e um agregado `Ticket` com as transições de cancelar, estornar e liquidar | Só portas com implementação vazia; tabela mínima ampliada pela F04 | A F03 define campos que só a F04 preenche, mas os ACs de lotação, preço e cascata ficam testáveis contra o banco real e a F04 não precisa migrar a tabela |
| Cascata do cancelamento | Síncrona, no mesmo `UnitOfWork` do cancelamento: um único `UPDATE tickets SET status = CASE …` por evento | Worker assíncrono com varredura em até 10 s | Não há janela de inconsistência nem scheduler; o cancelamento fica mais lento em eventos grandes, o que é irrelevante em eventos pequenos |
| Resposta tardia do gateway | `SettleTicketPaymentUseCase` faz update condicional `WHERE id = $1 AND status = 'PENDING'` | Só regra no agregado (load + save) | Atômico contra a cascata sem lock extra: se a cascata passou antes, o update não afeta linhas e o resultado sai com `applied: false` |
| Concorrência por evento | `SELECT … FOR UPDATE` na linha do evento (`findByIdForUpdate`) dentro do `UnitOfWork`, em editar, publicar e cancelar; a compra da F04 usa o mesmo método | Versão otimista; SERIALIZABLE | Serializa as operações de um mesmo evento; contenção baixa em eventos pequenos; sem retry nos chamadores |
| Fuso do formulário | America/Sao_Paulo fixo: o web converte `data + hora` para ISO com offset; o backend guarda `timestamptz` e compara com o relógio em UTC | TZ do processo; UTC puro | Determinístico em qualquer máquina; o PRD só usa datas com folga de dias, então o horário de verão histórico não pesa |
| Relógio | Gateway `Clock` (`now(): Date`) injetado nos use cases; `FakeClock` nos testes | `new Date()` dentro da entidade | "No futuro" fica testável sem esperar o tempo passar |
| Dinheiro | `price_cents` e `price_paid_cents` inteiros; o web aceita `30`, `30,5` e `30,50` e converte para centavos | `decimal` | Sem arredondamento de ponto flutuante; a receita da F07 é soma de inteiros |
| Catálogo à venda | `EventQueries.listOnSale()` e `findOnSaleById()` com `availableSeats` calculado em SQL, expostos por use cases sem rota HTTP na F03 | Cada feature consumidora escreve a própria consulta | Uma fórmula de disponibilidade só (PRD F03/F04/F05); F02 e F05 só acrescentam a rota |
| BFF do organizador | Server Components leem com `backendGet`; mutações são Server Actions em `app/organizador/eventos/actions.ts`, com `redirect` | Route Handlers + fetch no cliente (padrão da F01) | Menos arquivos e o token nunca chega ao navegador; diverge do BFF da F01, que continua valendo para auth |
| Dados de teste | O seed continua só com as 3 contas; eventos e ingressos vêm de builders em `apps/backend/tests/_shared/builders/` | Seed de demonstração | Segue a convenção da F01; o seed não acopla aos testes |
| Editar evento | `PUT` com todos os campos editáveis | `PATCH` parcial | O formulário sempre envia tudo; a validação fica única e completa |

**Premissas e convenções:**
- **Convenções herdadas da F01:**
  - seeding: seed só de contas; dados de teste por builders;
  - fixtures: `apps/backend/tests/_shared/fixtures/` (a F03 não precisa);
  - configuração de teste: `apps/backend/.env.test`;
  - mocks: classes fake nomeadas em `apps/backend/tests/_shared/fakes/`.
- **Regras de validação** (o PRD só fixa os mínimos):
  - nome de 2 a 120 caracteres após trim;
  - local de 2 a 160 caracteres após trim;
  - lotação inteira de 1 a 100.000;
  - preço de 1 a 10.000.000 centavos (R$ 0,01 a R$ 100.000,00).
- **Transições de status do evento:**
  - `DRAFT → PUBLISHED` (publicar) e `PUBLISHED → CANCELLED` (cancelar); não há outras;
  - cancelar um rascunho é bloqueado (`event_not_published`), porque o PRD e o design só oferecem "Cancelar" para evento publicado;
  - editar é permitido em `DRAFT` e em `PUBLISHED`.
- **Ordem de checagem:**
  - Em editar: shape (zod, 422) → evento existe e é do ator (404) → não cancelado (409 `event_cancelled`) → início no futuro (422 `event_in_past`) → lotação ≥ ocupadas (409 `capacity_below_occupied`).
  - Em publicar: 404 → cancelado (409 `event_cancelled`) → já publicado (409 `event_already_published`) → início no futuro (422 `event_in_past`).
  - Em cancelar: 404 → já cancelado (409 `event_already_cancelled`) → rascunho (409 `event_not_published`).
- **Código do ingresso:** 8 caracteres `[A-Z0-9]`, único (PRD F04). O exemplo `CTR-WN45W` do design é ignorado. A F03 só define a coluna; a geração é da F04.
- **Status do ingresso:** `PENDING`, `CONFIRMED`, `DECLINED`, `CANCELLED`, `REFUNDED`. Os rótulos em português ficam na F04.
- **Mensagens na tela:**
  - Do PRD (prevalece sobre o design quando divergem, como na F01):
    - "A data do evento precisa estar no futuro";
    - "A lotação não pode ser menor que as vagas já ocupadas";
    - "Evento cancelado não pode ser alterado";
    - "Evento já está cancelado".
  - Do design:
    - "Use um número inteiro, no mínimo 1.";
    - "O preço precisa ser maior que zero.";
    - "Corrija os campos marcados para salvar.";
    - "Rascunho salvo. O evento só aparece na vitrine depois de publicado.";
    - "Evento cancelado. Os ingressos são atualizados em até 10 segundos.";
    - "Evento cancelado. Os ingressos confirmados foram estornados e os pendentes, cancelados.";
    - as dicas "Mínimo de N, as vagas já ocupadas." e "O novo preço vale só para as próximas compras.".
  - Premissas (o design não cobre):
    - "Preencha o nome." e "Preencha o local.";
    - "Evento publicado. Ele já aparece na vitrine.";
    - "Alterações salvas.".
- **Modos da página de gestão:**
  - `?editar=1` abre o formulário de edição;
  - `?cancelar=1` abre a confirmação de cancelamento;
  - `?aviso=<rascunho|publicado|salvo|cancelado>` mostra o aviso da última ação;
  - em evento cancelado, `?editar=1` mostra o aviso "Evento cancelado não pode ser alterado" no lugar do formulário.
- **Ações por status:**
  - rascunho mostra Publicar e Editar;
  - publicado mostra Editar e Cancelar evento;
  - cancelado não mostra ações.
- **Ocupação na tela:**
  - a gestão mostra "X de Y vagas ocupadas", a `BarraOcupacao` e "N vagas disponíveis";
  - a linha de "Meus eventos" mostra a ocupação e o resumo "N disponíveis", sem receita;
  - os contadores por status, a receita e o check-in entram com F06/F07.
- **Id inválido:** um `eventId` fora do formato UUID responde 404 `event_not_found`, igual a inexistente.
- **Knip:** os use cases de catálogo e de liquidação ainda não têm chamador em produção. Eles são importados pelos próprios specs, que o plugin Vitest do Knip conta como entrada. Se o gate reclamar, instancie-os em `main.ts` e exporte-os no objeto de bootstrap, sem mexer na config do Knip.

## 4. Component Overview

**Backend — domínio:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `apps/backend/src/domain/event/event.entity.ts` | Novo | Agregado Evento | `create(props, now)` em `DRAFT`; `edit(props, occupiedSeats, now)`; `publish(now)`; `cancel()`; `availableSeats(occupied)`; getters |
| `apps/backend/src/domain/event/event-id.vo.ts` | Novo | VO | `extends Id`; valida UUID (formato inválido → `EventNotFoundError`) |
| `apps/backend/src/domain/event/event-name.vo.ts` | Novo | VO | 2–120 após trim |
| `apps/backend/src/domain/event/venue.vo.ts` | Novo | VO | 2–160 após trim |
| `apps/backend/src/domain/event/capacity.vo.ts` | Novo | VO | Inteiro 1–100.000; `assertCovers(occupied)` |
| `apps/backend/src/domain/event/price.vo.ts` | Novo | VO | Centavos inteiros 1–10.000.000 |
| `apps/backend/src/domain/event/starts-at.vo.ts` | Novo | VO | Data válida; `assertFuture(now)` |
| `apps/backend/src/domain/event/event-status.vo.ts` | Novo | VO | `DRAFT`, `PUBLISHED`, `CANCELLED` e as transições permitidas |
| `apps/backend/src/domain/event/event.repository.ts` | Novo | Interface | `findById`, `findByIdForUpdate`, `save` |
| `apps/backend/src/domain/event/event.queries.ts` | Novo | Interface + DTOs | `listByOrganizer(organizerId)`, `detailById(id)`, `listOnSale()`, `findOnSaleById(id)`; DTOs `OrganizerEventItem`, `OnSaleEvent` |
| `apps/backend/src/domain/event/clock.gateway.ts` | Novo | Interface | `Clock.now(): Date` |
| `apps/backend/src/domain/event/errors.ts` | Novo | Erros | `EventNotFoundError` (404 `event_not_found`); `InvalidEventError` (422 `invalid_request`); `EventInPastError` (422 `event_in_past`); `CapacityBelowOccupiedError` (409 `capacity_below_occupied`); `EventCancelledError` (409 `event_cancelled`); `EventAlreadyCancelledError` (409 `event_already_cancelled`); `EventNotPublishedError` (409 `event_not_published`); `EventAlreadyPublishedError` (409 `event_already_published`). Mensagens com o valor recebido e a forma esperada |
| `apps/backend/src/domain/ticket/ticket.entity.ts` | Novo | Agregado Ingresso | `restore()`; `TicketStatus`; `isOccupying` (pendente ou confirmado); `settle(approved)` só a partir de `PENDING` |
| `apps/backend/src/domain/ticket/ticket.repository.ts` | Novo | Interface | `findById`, `countOccupiedByEvent(eventId)`, `cancelAllForEvent(eventId)` → `{ cancelled, refunded }`, `settleIfPending(ticketId, status)` → `boolean` |
| `apps/backend/src/domain/ticket/errors.ts` | Novo | Erros | `TicketNotFoundError` (404 `ticket_not_found`) |

**Backend — use cases:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `apps/backend/src/usecase/event/create-event.usecase.ts` + `.dto.ts` | Novo | Criar | `assertOrganizer`; `Event.create` com `clock.now()`; salva; devolve o detalhe |
| `apps/backend/src/usecase/event/update-event.usecase.ts` + `.dto.ts` | Novo | Editar | UoW → `findByIdForUpdate` → `assertOwnedBy` → `countOccupiedByEvent` → `event.edit` → `save` |
| `apps/backend/src/usecase/event/publish-event.usecase.ts` + `.dto.ts` | Novo | Publicar | UoW → lock → dono → `event.publish(now)` → `save` |
| `apps/backend/src/usecase/event/cancel-event.usecase.ts` + `.dto.ts` | Novo | Cancelar | UoW → lock → dono → `event.cancel()` → `save` → `tickets.cancelAllForEvent`; devolve o evento e as contagens |
| `apps/backend/src/usecase/event/list-organizer-events.usecase.ts` + `.dto.ts` | Novo | Meus eventos | `assertOrganizer`; `queries.listByOrganizer(actor.id)` |
| `apps/backend/src/usecase/event/get-organizer-event.usecase.ts` + `.dto.ts` | Novo | Detalhe | `queries.detailById` → 404 se nulo → `assertOwnedBy` |
| `apps/backend/src/usecase/event/list-on-sale-events.usecase.ts` + `.dto.ts` | Novo | Catálogo (F02, F05) | `queries.listOnSale()` |
| `apps/backend/src/usecase/event/get-on-sale-event.usecase.ts` + `.dto.ts` | Novo | Evento à venda (F02, F04, F05) | `queries.findOnSaleById(id)`; id inválido → `null` |
| `apps/backend/src/usecase/ticket/settle-ticket-payment.usecase.ts` + `.dto.ts` | Novo | Liquidar (F04, F05) | `settleIfPending`; se não aplicou, lê o status atual; ingresso inexistente → `TicketNotFoundError`; devolve `{ status, applied }` |

**Backend — infra:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `apps/backend/prisma/schema.prisma` | Modificado | Schema | `Event`, `Ticket`, `EventStatus`, `TicketStatus`; relações com `User` |
| `apps/backend/src/infra/persistence/prisma-unit-of-work.ts` | Novo | UoW | `prisma.$transaction` + `runInTransaction` do `transaction-context.ts` |
| `apps/backend/src/infra/repository/event/event.prisma-repository.ts` | Novo | Persistência | `currentTransaction(prisma)`; `findByIdForUpdate` via `$queryRaw … FOR UPDATE` |
| `apps/backend/src/infra/repository/event/event.in-memory-repository.ts` | Novo | Fake | Exigido pelo `check-architecture.ts` |
| `apps/backend/src/infra/repository/event/event.mapper.ts` | Novo | Mapper | Entidade ↔ linha |
| `apps/backend/src/infra/repository/ticket/ticket.prisma-repository.ts` | Novo | Persistência | `cancelAllForEvent` num único `UPDATE … SET status = CASE status WHEN 'CONFIRMED' THEN 'REFUNDED' ELSE 'CANCELLED' END WHERE event_id = $1 AND status IN ('PENDING','CONFIRMED')`; `settleIfPending` com `updateMany` condicional |
| `apps/backend/src/infra/repository/ticket/ticket.in-memory-repository.ts` | Novo | Fake | Mesma semântica condicional |
| `apps/backend/src/infra/repository/ticket/ticket.mapper.ts` | Novo | Mapper | Entidade ↔ linha |
| `apps/backend/src/infra/queries/event/event.prisma-queries.ts` | Novo | Leitura | Ocupação por `COUNT … FILTER (WHERE status IN ('PENDING','CONFIRMED'))`; disponíveis = 0 se cancelado |
| `apps/backend/src/infra/queries/event/event.in-memory-queries.ts` | Novo | Fake | Mesma fórmula |
| `apps/backend/src/infra/gateway/system-clock.gateway.ts` | Novo | Relógio | `new Date()` |
| `apps/backend/src/infra/http/event/*.handler.ts` | Novo | Handlers | `list-organizer-events`, `create-event`, `get-organizer-event`, `update-event`, `publish-event`, `cancel-event`; zod no shape, chamam o use case, sem `try/catch` |
| `apps/backend/src/infra/http/event/event.routes.ts` | Novo | Rotas | As 6 rotas da §5 |
| `apps/backend/src/infra/http/index.ts` | Modificado | Rotas | Registra `eventRoutes` |
| `apps/backend/src/main.ts` | Modificado | Composition root | UoW, repositórios, queries, relógio, use cases, handlers |
| `apps/backend/tests/_shared/db.ts` | Modificado | Testes | `resetDatabase` trunca `tickets`, `events` e `users` |
| `apps/backend/tests/_shared/builders/event.builder.ts` | Novo | Testes | Evento com defaults válidos (início = agora + 30 dias) e overrides, inclusive status e início no passado |
| `apps/backend/tests/_shared/builders/ticket.builder.ts` | Novo | Testes | Ingresso com código único, status e `pricePaidCents` configuráveis |
| `apps/backend/tests/_shared/fakes/fake-clock.ts` | Novo | Testes | `FakeClock` com `set(date)` |

**Frontend:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|---|---|---|---|
| `apps/web/lib/backend.ts` | Modificado | Cliente do backend | `backendGet(path)` e `backendSend(method, path, body?)` com `Authorization: Bearer` lido do cookie `catraca_session` |
| `apps/web/lib/evento.ts` | Novo | Tipos | `EventoOrganizador`, `SituacaoEvento` (`rascunho`, `publicado`, `cancelado`) e o mapeamento dos status do backend |
| `apps/web/lib/fuso.ts` | Novo | Fuso | `camposParaIso(data, hora)` e `isoParaCampos(iso)` em America/Sao_Paulo |
| `apps/web/lib/formatar.ts` | Novo | Formatação | `dataPorExtenso`, `reais`, `plural` (porta de `docs/design-system` utils) |
| `apps/web/lib/preco.ts` | Novo | Preço | `lerPreco("30,50")` → 3050 centavos |
| `apps/web/lib/validacao-evento.ts` | Novo | Validação | Erros por campo com as mensagens da §3; mínimo de lotação = ocupadas |
| `apps/web/app/organizador/eventos/page.tsx` | Modificado | Meus eventos | Lista `LinhaEvento`; `EstadoVazio` quando não há eventos |
| `apps/web/app/organizador/eventos/novo/page.tsx` | Novo | Criar evento | `FormularioEvento` ligado a `criarEvento` |
| `apps/web/app/organizador/eventos/[id]/page.tsx` | Novo | Gestão | Cabeçalho, ações por status, aviso, modo edição, confirmação, ocupação; `notFound()` em 404 |
| `apps/web/app/organizador/eventos/actions.ts` | Novo | Server Actions | `criarEvento`, `salvarEvento`, `publicarEvento`, `cancelarEvento`; mapeiam os códigos de erro do backend para as mensagens da §3 |
| `apps/web/components/FormularioEvento.tsx` | Novo | Formulário (client) | Campos, dicas, erros, prévia; usa `useActionState` |
| `apps/web/components/PreviaEvento.tsx`, `Cartaz.tsx` | Novo | Prévia | Porta do design system |
| `apps/web/components/CabecalhoGestao.tsx` | Novo | Cabeçalho | Situação, nome, data, local, lotação, preço, ações |
| `apps/web/components/LinhaEvento.tsx` | Novo | Linha | Situação, dados, ocupação, "Gerenciar"; sem receita |
| `apps/web/components/SituacaoEvento.tsx`, `BarraOcupacao.tsx`, `Aviso.tsx` | Novo | Primitivos | Porta do design system |
| `apps/web/components/ConfirmarCancelamento.tsx` | Novo | Confirmação | Texto com confirmados e pendentes; botões "Cancelar evento" e "Manter evento" |
| `apps/web/components/OcupacaoEvento.tsx` | Novo | Ocupação | "X de Y vagas ocupadas", barra, "N vagas disponíveis" |

**Database:**

| Arquivo de Migration | Tabelas Afetadas | Operação | Notas |
|---|---|---|---|
| `apps/backend/prisma/migrations/<ts>_create_events_and_tickets/migration.sql` | `events`, `tickets` | CREATE | Gerada com `./scripts/migrate-dev.sh -- --name create_events_and_tickets`; os `CHECK` são acrescentados à mão no SQL gerado |

## 5. API Contracts

Todas as rotas exigem `Authorization: Bearer <token>` de um organizador.
- Sem token → 401 `{ "error": "unauthenticated" }`.
- Participante → 403 `{ "error": "forbidden" }`.
- Evento inexistente, de outro organizador ou com id fora do formato UUID → 404 `{ "error": "event_not_found" }`, com corpo idêntico nos três casos.

**Objeto `event` (resposta comum):**

| Field | Type | Description |
|---|---|---|
| `id` | `string` | UUID |
| `name` | `string` | Nome |
| `startsAt` | `string` | ISO 8601 em UTC |
| `venue` | `string` | Local |
| `capacity` | `number` | Lotação |
| `priceCents` | `number` | Preço vigente em centavos |
| `status` | `string` | `DRAFT` \| `PUBLISHED` \| `CANCELLED` |
| `occupiedSeats` | `number` | Pendentes + confirmados |
| `availableSeats` | `number` | `capacity − occupiedSeats`; 0 se `CANCELLED` |

```json
{ "id": "5f0c…", "name": "Domingo de Choro", "startsAt": "2027-01-10T23:00:00.000Z", "venue": "Bar do Nilo, São Paulo", "capacity": 80, "priceCents": 3000, "status": "PUBLISHED", "occupiedSeats": 65, "availableSeats": 15 }
```

### Endpoint: Listar Meus Eventos
- **Method:** GET · **Path:** `/api/organizer/events`
- **Response 200:** `{ "events": [event, …] }`, só do ator, ordenados por `startsAt` crescente.

### Endpoint: Criar Evento
- **Method:** POST · **Path:** `/api/organizer/events`

| Field | Type | Required | Validation | Description |
|---|---|---|---|---|
| `name` | `string` | Sim | 2–120 após trim | Nome |
| `startsAt` | `string` | Sim | ISO 8601 com offset; no futuro | Início |
| `venue` | `string` | Sim | 2–160 após trim | Local |
| `capacity` | `integer` | Sim | 1–100.000 | Lotação |
| `priceCents` | `integer` | Sim | 1–10.000.000 | Preço |

```json
{ "name": "Carnaval no Balcão", "startsAt": "2027-02-06T16:00:00-03:00", "venue": "Bar do Nilo, São Paulo", "capacity": 150, "priceCents": 3500 }
```

- **Response 201:** `{ "event": { …, "status": "DRAFT", "occupiedSeats": 0, "availableSeats": 150 } }`

| Code | HTTP Status | Description |
|---|---|---|
| `invalid_request` | 422 | Campo faltando, de tipo errado ou fora dos limites |
| `event_in_past` | 422 | `startsAt` não está no futuro |

### Endpoint: Detalhar Evento
- **Method:** GET · **Path:** `/api/organizer/events/{eventId}`
- **Response 200:** `{ "event": event }`

### Endpoint: Editar Evento
- **Method:** PUT · **Path:** `/api/organizer/events/{eventId}`
- **Request:** mesmo corpo da criação.
- **Response 200:** `{ "event": event }`. O novo `priceCents` não altera o `price_paid_cents` de ingressos existentes.

| Code | HTTP Status | Description |
|---|---|---|
| `invalid_request` | 422 | Shape inválido |
| `event_cancelled` | 409 | Evento cancelado não pode ser alterado |
| `event_in_past` | 422 | `startsAt` não está no futuro |
| `capacity_below_occupied` | 409 | `capacity` < vagas ocupadas |

### Endpoint: Publicar Evento
- **Method:** POST · **Path:** `/api/organizer/events/{eventId}/publish` · sem corpo
- **Response 200:** `{ "event": { …, "status": "PUBLISHED" } }`

| Code | HTTP Status | Description |
|---|---|---|
| `event_cancelled` | 409 | Evento cancelado não pode ser republicado |
| `event_already_published` | 409 | Já publicado |
| `event_in_past` | 422 | O início do rascunho já passou |

### Endpoint: Cancelar Evento
- **Method:** POST · **Path:** `/api/organizer/events/{eventId}/cancel` · sem corpo
- **Response 200:**

```json
{ "event": { "id": "5f0c…", "status": "CANCELLED", "occupiedSeats": 0, "availableSeats": 0, "…": "…" }, "cancelledTickets": 4, "refundedTickets": 61 }
```

| Code | HTTP Status | Description |
|---|---|---|
| `event_already_cancelled` | 409 | Evento já está cancelado |
| `event_not_published` | 409 | Rascunho não pode ser cancelado |

### Interfaces in-process para features seguintes (sem rota na F03)

| Use case | Entrada | Saída | Consumidor |
|---|---|---|---|
| `ListOnSaleEventsUseCase` | — | `OnSaleEvent[]` = `{ id, name, startsAt, venue, priceCents, capacity, availableSeats }`, só `PUBLISHED`, ordenado por `startsAt` | F02, F05 |
| `GetOnSaleEventUseCase` | `{ eventId }` | `OnSaleEvent \| null` (`null` para inexistente, rascunho, cancelado ou id inválido) | F02, F04, F05 |
| `SettleTicketPaymentUseCase` | `{ ticketId, approved }` | `{ status, applied }`; `applied: false` quando o ingresso não estava `PENDING` | F04, F05 |

## 6. Data Model

**Tabela: `events`**

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `uuid` | Não | `gen_random_uuid()` | PK |
| `organizer_id` | `uuid` | Não | - | FK `users(id)` |
| `name` | `varchar(120)` | Não | - | |
| `venue` | `varchar(160)` | Não | - | |
| `starts_at` | `timestamptz` | Não | - | |
| `capacity` | `integer` | Não | - | ≥ 1 |
| `price_cents` | `integer` | Não | - | > 0; preço vigente |
| `status` | `"EventStatus"` | Não | `'DRAFT'` | |
| `published_at` | `timestamptz` | Sim | - | |
| `cancelled_at` | `timestamptz` | Sim | - | |
| `created_at` | `timestamptz` | Não | `NOW()` | |
| `updated_at` | `timestamptz` | Não | `NOW()` | `@updatedAt` |

**Tabela: `tickets`**

| Column | Type | Nullable | Default | Description |
|---|---|---|---|---|
| `id` | `uuid` | Não | `gen_random_uuid()` | PK |
| `event_id` | `uuid` | Não | - | FK `events(id)` |
| `code` | `varchar(8)` | Não | - | `[A-Z0-9]{8}`, único |
| `status` | `"TicketStatus"` | Não | `'PENDING'` | |
| `price_paid_cents` | `integer` | Não | - | Preço vigente no momento da compra |
| `participant_id` | `uuid` | Sim | - | FK `users(id)`; nulo em compra de parceiro |
| `buyer_email` | `varchar(254)` | Sim | - | Preenchido em compra de parceiro |
| `checked_in` | `boolean` | Não | `false` | |
| `created_at` | `timestamptz` | Não | `NOW()` | |
| `updated_at` | `timestamptz` | Não | `NOW()` | `@updatedAt` |

**Índices:**

| Nome do Índice | Colunas | Tipo | Propósito |
|---|---|---|---|
| `ix_events_organizer_starts` | `organizer_id, starts_at` | btree | Meus eventos |
| `ix_events_status_starts` | `status, starts_at` | btree | Catálogo à venda |
| `uq_tickets_code` | `code` | btree unique | Check-in (F06) |
| `ix_tickets_event_status` | `event_id, status` | btree | Ocupação, cascata, painel |

**Constraints:**

| Constraint | Tipo | Definição | Propósito |
|---|---|---|---|
| `pk_events`, `pk_tickets` | PRIMARY KEY | `id` | |
| `fk_events_organizer` | FOREIGN KEY | `organizer_id → users(id) ON DELETE RESTRICT` | |
| `fk_tickets_event` | FOREIGN KEY | `event_id → events(id) ON DELETE RESTRICT` | |
| `fk_tickets_participant` | FOREIGN KEY | `participant_id → users(id) ON DELETE RESTRICT` | |
| `ck_events_capacity` | CHECK | `capacity >= 1` | Defesa em profundidade |
| `ck_events_price` | CHECK | `price_cents > 0` | |
| `ck_tickets_price` | CHECK | `price_paid_cents > 0` | |
| `ck_tickets_buyer` | CHECK | `participant_id IS NOT NULL OR buyer_email IS NOT NULL` | Todo ingresso tem comprador |

**Exemplo de Migration:**
```sql
CREATE TYPE "EventStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CANCELLED');
CREATE TYPE "TicketStatus" AS ENUM ('PENDING', 'CONFIRMED', 'DECLINED', 'CANCELLED', 'REFUNDED');

CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(120) NOT NULL,
    venue VARCHAR(160) NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    capacity INTEGER NOT NULL CONSTRAINT ck_events_capacity CHECK (capacity >= 1),
    price_cents INTEGER NOT NULL CONSTRAINT ck_events_price CHECK (price_cents > 0),
    status "EventStatus" NOT NULL DEFAULT 'DRAFT',
    published_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ix_events_organizer_starts ON events(organizer_id, starts_at);
CREATE INDEX ix_events_status_starts ON events(status, starts_at);

CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
    code VARCHAR(8) NOT NULL CONSTRAINT uq_tickets_code UNIQUE,
    status "TicketStatus" NOT NULL DEFAULT 'PENDING',
    price_paid_cents INTEGER NOT NULL CONSTRAINT ck_tickets_price CHECK (price_paid_cents > 0),
    participant_id UUID REFERENCES users(id) ON DELETE RESTRICT,
    buyer_email VARCHAR(254),
    checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_tickets_buyer CHECK (participant_id IS NOT NULL OR buyer_email IS NOT NULL)
);
CREATE INDEX ix_tickets_event_status ON tickets(event_id, status);
```

## 7. Testing Strategy

**Arquivos de teste (backend):**

| Arquivo de Teste | Tipo de Teste | Alvo | Meta de Cobertura |
|---|---|---|---|
| `src/domain/event/event.entity.spec.ts` | Unit | `Event` | Todas as transições e bloqueios |
| `src/domain/event/capacity.vo.spec.ts`, `price.vo.spec.ts`, `starts-at.vo.spec.ts`, `event-name.vo.spec.ts`, `venue.vo.spec.ts` | Unit | VOs | Limites e mensagens com o valor recebido |
| `src/domain/ticket/ticket.entity.spec.ts` | Unit | `Ticket` | `settle` só a partir de `PENDING` |
| `src/usecase/event/*.usecase.spec.ts` | Unit | Use cases de evento | Com repositórios e queries in-memory, `FakeClock` e UoW in-memory |
| `src/usecase/ticket/settle-ticket-payment.usecase.spec.ts` | Unit | Liquidação | Aplicado, ignorado e inexistente |
| `src/infra/repository/event/event.prisma-repository.integration.spec.ts` | Integration | Repositório | `findByIdForUpdate` bloqueia uma segunda transação até o commit |
| `src/infra/repository/ticket/ticket.prisma-repository.integration.spec.ts` | Integration | Repositório | Cascata com `CASE`; `settleIfPending` condicional |
| `src/infra/queries/event/event.prisma-queries.integration.spec.ts` | Integration | Queries | Fórmula de ocupação e disponibilidade; catálogo |
| `src/infra/http/event/event.routes.integration.spec.ts` | Integration | Rotas | `buildFastifyServer(...).inject` contra o banco `_test` |

**Funções de teste principais:**

| Função de Teste | Descrição | Asserções |
|---|---|---|
| `creates event as draft` | Criação válida | Status `DRAFT`; disponíveis = lotação |
| `rejects start date in the past on create, edit and publish` | Início passado | `EventInPastError` nas três operações |
| `blocks capacity below occupied seats` | Lotação 2 com 3 ocupadas | `CapacityBelowOccupiedError`; lotação inalterada |
| `accepts capacity equal to occupied seats` | Lotação = ocupadas | Salva |
| `price change keeps price paid of existing tickets` | Preço 3000 → 4500 | `price_paid_cents` continua 3000 |
| `cancels pending and refunds confirmed in the same transaction` | Cascata | Resposta já reflete os status; recusados intocados |
| `blocks edit and publish of cancelled event` | Cancelado | `EventCancelledError` |
| `blocks cancel of cancelled and draft events` | Cancelar | `EventAlreadyCancelledError`, `EventNotPublishedError` |
| `settle ignores ticket already cancelled or refunded` | Resposta tardia | `applied: false`; status preservado |
| `settle declined releases the seat` | Recusa | Ocupadas −1 |
| `foreign event responds exactly like missing event` | Outro organizador | Mesmo status e corpo de um UUID aleatório |
| `on-sale catalog lists only published events with available seats` | Catálogo | Sem rascunho nem cancelado; `availableSeats` correto |
| `concurrent capacity edit and cancel serialize on the event row` | Lock | A segunda transação vê o estado da primeira |

**Testes de frontend** (via skill `playwright-cli`, sem pasta `e2e/`, só fluxos críticos):
- Criar evento válido → gestão em "Rascunho" com o aviso de rascunho salvo.
- Data no passado → "A data do evento precisa estar no futuro".
- Editar a lotação abaixo das ocupadas → "A lotação não pode ser menor que as vagas já ocupadas".
- Publicar → ações "Editar" e "Cancelar evento".
- Cancelar → confirmação → "Cancelado", sem ações.
- Outro organizador abre a gestão → "Evento não encontrado".
