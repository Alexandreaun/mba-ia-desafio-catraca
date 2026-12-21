## Visão Geral dos Documentos

Cada feature produz TRÊS arquivos em uma subpasta:

| Arquivo | Propósito | Foco do Conteúdo |
|------|---------|---------------|
| `spec.md` | Especificação técnica | Arquitetura, contratos de API, modelos de dados, estratégia de testes |
| `plan.md` | Roteiro de implementação | Fases, passos numerados com descrições de alto nível |
| `contract.md` | Contrato de comportamento | Itens GWT agnósticos de stack por superfície de verificação, com um coverage manifest ligando todo AC da §9 do PRD aos itens que o cobrem. Lido pelos agentes implementador e avaliador. Veja `contract-template.md` para o formato completo. |

---

## Níveis de Complexidade

Classifique as features antes de gerar os documentos:

| Complexidade | Critérios |
|------------|----------|
| `trivial` | Componente único, sem mudanças de API, sem mudanças de DB, sem integrações |
| `simple` | Poucos componentes, 1-10 endpoints, mudanças leves de schema do DB, sem integrações |
| `medium` | Múltiplos componentes, 11-30 endpoints, mudanças regulares de schema do DB, integrações básicas |
| `complex` | Múltiplas camadas, 30+ endpoints, migrations de DB complexas, serviços externos |

**Escala de profundidade por complexidade:**

| Seção | trivial | simple | medium | complex |
|---------|---------|--------|--------|---------|
| 1. Overview | 2-3 parágrafos | 2-3 parágrafos | 3-4 parágrafos | 4-5 parágrafos |
| 2. Architecture | 1-2 componentes | 2-4 componentes | 4-8 componentes | 8+ componentes |
| 3. Decisions | 1 decisão | 1-2 decisões | 2-4 decisões | 4-6 decisões |
| 4. Components | 2-4 arquivos | 4-6 arquivos | 6-10 arquivos | 10+ arquivos |
| 5. API Contracts | Pular | 1-2 endpoints | 3-5 endpoints | 5+ endpoints |
| 6. Data Model | Pular | Schema básico | Schema completo + índices | Schema completo + migration |
| 7. Testing | Testes básicos | Arquivos de teste + funções | Abrangente | Matriz de testes completa |

**Escala do documento PLAN:**

| Complexidade | Fases | Passos | Detalhe da Descrição |
|------------|--------|-------|-------------------|
| trivial | 1 | 1 | Alto nível (1-2 frases) |
| simple | 2 | 3 | Alto nível (1-3 frases) |
| medium | 3-4 | 4-5 | Alto nível (1-3 frases) |
| complex | 5-7 | 5-10 | Alto nível (1-3 frases) |

---

## Estrutura do Documento SPEC (7 Seções)

### Seção 1: Technical Overview

**Conteúdo:**
- **O quê:** Descrição breve do que será implementado
- **Por quê:** Motivação técnica (não justificativa de negócio)
- **Escopo:** O que está incluído vs. excluído

### Seção 2: Architecture Impact

**Conteúdo:**
- Lista de componentes afetados com caminhos de arquivo
- Diagrama Mermaid mostrando componentes e fluxo de dados

**Regra de aspas nos labels do Mermaid (deve ser seguida):**

Envolva qualquer label de nó em aspas duplas quando ele contiver um caractere delimitador de forma ou de aresta: `/`, `\`, `(`, `)`, `[`, `]`, `{`, `}`, `|`, ou `"`. Caso contrário o parser do Mermaid os trata como modificadores de forma e quebra o diagrama.

- Errado: `A[/login page]` — a `/` inicial abre uma forma de trapézio que nunca fecha
- Certo: `A["/login page"]`
- Errado: `B[src/app/page.tsx (RSC)]` — barra mais parênteses dentro do label
- Certo: `B["src/app/page.tsx (RSC)"]`
- Identificadores ASCII simples ficam bem sem aspas: `[SiteHeader]`, `[Hero]`, `[Database]`

Regra prática: se um label contém um caminho, uma anotação de tipo, um esclarecimento entre parênteses, ou qualquer pontuação além de espaços e hífens, coloque entre aspas.

**Padrões de diagrama:**

Apenas frontend:
```mermaid
graph TD
    A[Participante] --> B[Purchase Form]
    B --> C[State Management]
    C --> D[UI Update]
```

Fullstack:
```mermaid
graph TD
    A[Participante] --> B[Vitrine]
    B --> C[API Client]
    C --> D["POST /events/{id}/tickets"]
    D --> E[Ticket Service]
    E --> F[Database]
```

Com serviços externos:
```mermaid
graph TD
    A[Participante] --> B[Vitrine]
    B --> C[Backend API]
    C --> D[Ticket Service]
    D --> E[Database]
    D --> F["Gateway de Pagamento (simulado)"]
```

### Seção 3: Technical Decisions

**Formato:**

| Decisão | Abordagem Escolhida | Alternativa Considerada | Trade-off |
|----------|----------------|----------------------|-----------|
| [Decisão] | [Escolha] | [Alternativa] | [O que aceitamos] |

### Seção 4: Component Overview

**Tabelas por camada:**

**Frontend:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|-----------|--------------|---------|---------------------|
| `src/components/Feature.tsx` | Novo | Propósito | 2-3 responsabilidades |

**Backend:**

| Caminho do Arquivo | Novo/Modificado | Propósito | Responsabilidades Principais |
|-----------|--------------|---------|---------------------|
| `app/services/feature.py` | Novo | Lógica de negócio | 2-3 responsabilidades |

**Database:**

| Arquivo de Migration | Tabelas Afetadas | Operação | Notas |
|----------------|-----------------|-----------|-------|
| `YYYYMMDD_create_table.sql` | `table_name` | CREATE | Propósito |

### Seção 5: API Contracts

**Para cada endpoint, inclua:**

- Method, Path, Authentication
- Tabela de Request com: Field, Type, Required, Validation, Description
- Exemplo de Request em JSON
- Tabela de Response com: Field, Type, Description
- Exemplo de Response em JSON
- Tabela de códigos de erro com: Code, HTTP Status, Description

**Exemplo:**

**Endpoint: Comprar Ingresso (API de Parceiros)**
- **Method:** POST
- **Path:** `/api/partner/events/{eventId}/purchases`
- **Authentication:** header `X-Api-Key` com a chave de parceiro

**Request:**

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `buyerEmail` | `string` | Sim | formato de e-mail válido | E-mail do comprador |
| `cardNumber` | `string` | Sim | exatamente 16 dígitos | Número do cartão simulado (gateway de pagamento) |

**Exemplo de Request:**
```json
{
  "buyerEmail": "ana@example.com",
  "cardNumber": "4000000000000001"
}
```

**Response (Sucesso - 202):**

| Field | Type | Description |
|-------|------|-------------|
| `ticketId` | `string` | ID do ingresso criado |
| `code` | `string` | Código único usado no check-in (R09) |
| `status` | `string` | Sempre "pending" na criação (R06) |

**Exemplo de Response:**
```json
{
  "ticketId": "tkt_51xq",
  "code": "K7Q2M9XA",
  "status": "pending"
}
```

**Error Codes:**

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `unauthorized` | 401 | Header `X-Api-Key` ausente ou com chave inválida |
| `invalid_request` | 422 | Corpo inválido: campo faltando, e-mail mal formado, ou `cardNumber` sem 16 dígitos |
| `event_not_available` | 404 | Evento inexistente, em rascunho, ou cancelado |
| `sold_out` | 409 | Sem vagas disponíveis (R05/R07) |

Nota: erros são strings em minúsculas no corpo (`{"error": "sold_out"}`), não códigos alfanuméricos como `TOKEN001` — siga o vocabulário já fixado pelo contrato da API de parceiros (ver `contract-template.md`) em vez de inventar um novo esquema de código.

### Seção 6: Data Model

**Para cada tabela, inclua:**

**Tabela: `tickets`**

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| `id` | `uuid` | Não | `gen_random_uuid()` | Chave primária |
| `event_id` | `uuid` | Não | - | FK para o evento comprado |
| `code` | `varchar(16)` | Não | - | Código único usado no check-in (R09) |
| `status` | `varchar(20)` | Não | `'pending'` | Um de: pending, confirmed, declined, cancelled, refunded |
| `price_paid_cents` | `integer` | Não | - | Preço vigente no momento da compra (R03) |
| `buyer_email` | `varchar(255)` | Sim | - | Preenchido em compras via API de parceiros |
| `participant_id` | `uuid` | Sim | - | FK para o participante; nulo em compras via API de parceiros |
| `checked_in` | `boolean` | Não | `false` | Passou pelo check-in — não é um status (ver brief) |
| `created_at` | `timestamptz` | Não | `NOW()` | Usado para apurar vagas ocupadas (R05) e receita (R12) |

**Índices:**

| Nome do Índice | Colunas | Tipo | Propósito |
|------------|---------|------|---------|
| `ix_tickets_code` | `code` | btree unique | Lookup por código no check-in (R10) |
| `ix_tickets_event_status` | `event_id, status` | btree | Contagem de vagas ocupadas e painel (R05, R12) |

**Constraints:**

| Constraint | Tipo | Definição | Propósito |
|------------|------|------------|---------|
| `pk_tickets` | PRIMARY KEY | `id` | Identificador único |
| `fk_tickets_event` | FOREIGN KEY | `event_id REFERENCES events(id)` | Integridade referencial |
| `uq_tickets_code` | UNIQUE | `code` | Código nunca se repete (R09) |

**Notas Cross-Database:**
- Use `uuid` com um helper de GUID para compatibilidade PostgreSQL/SQLite
- Use `decimal(10,4)` ou inteiro em centavos (`price_paid_cents`) em vez do tipo `money`
- Use o padrão de enum `varchar(20)` para `status` em vez de ENUM nativo — os 5 valores (pending/confirmed/declined/cancelled/refunded) vêm do brief, não do dialeto do banco
- Use `timestamptz` (PostgreSQL) com fallback para `datetime` (SQLite)

**Exemplo de Migration:**
```sql
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    code VARCHAR(16) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    price_paid_cents INTEGER NOT NULL,
    buyer_email VARCHAR(255),
    participant_id UUID REFERENCES participants(id),
    checked_in BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX ix_tickets_event_status ON tickets(event_id, status);
```

### Seção 7: Testing Strategy

**Estrutura de Arquivos de Teste:**

| Arquivo de Teste | Tipo de Teste | Alvo | Meta de Cobertura |
|-----------|-----------|--------|---------------|
| `tests/unit/test_ticket_service.py` | Unit | `TicketService` | 90% |
| `tests/integration/test_partner_api.py` | Integration | Endpoints da API de parceiros | 80% |

**Para cada arquivo de teste, liste as funções:**

| Função de Teste | Descrição | Asserções |
|---------------|-------------|------------|
| `test_purchase_success` | Compra válida com vaga disponível | Retorna ticket `pending`, vaga ocupada persistida |
| `test_purchase_sold_out` | Compra sem vaga disponível | Responde 409 `sold_out`, nenhum ticket criado |

---

## Estrutura do Documento PLAN

### Cabeçalho

```markdown
# Implementation Plan: [Feature Name]

**Prerequisites:**
- Ferramentas/bibliotecas com versões
- Variáveis de ambiente
- Arquivos de configuração
```

### Fases e Passos

**Formato:**
```markdown
### Stage N: [Phase Name]

**1. Component Name** - Descrição de alto nível do que precisa ser feito. Referencie a spec para detalhes técnicos.

**2. Next Component** - Outra descrição de alto nível...
```

**Numeração:** Contínua ao longo de todas as fases (1, 2, 3, 4...)

**Requisitos da descrição do passo:**
- 1-3 frases descrevendo O QUE precisa ser feito
- Foque no resultado, não em detalhes de implementação
- Referencie a spec para detalhes técnicos
- A spec contém todos os detalhes técnicos; o plan guia a ordem de execução

**Evite nas descrições dos passos:**
- Tipos de dado específicos, nomes de coluna, assinaturas de método
- Regras de validação, constraints, comportamentos de cascade
- Trechos de código ou pseudocódigo
- Referências a testes

---

## Diretrizes de Conteúdo

### Documento SPEC - FAÇA:

1. Inclua caminhos de arquivo completos com responsabilidades
2. Inclua exemplos detalhados de request/response em JSON
3. Inclua tipos de campo, regras de validação, códigos de erro
4. Inclua schemas de tabela completos com índices, constraints
5. Inclua exemplos de migration SQL
6. Inclua nomes específicos de arquivos de teste e funções
7. Use diagramas Mermaid para arquitetura
8. Apresente trade-offs das decisões
9. Referencie padrões existentes: "Siga o padrão X da feature Y"

### Documento SPEC - NÃO FAÇA:

1. Incluir implementação de código de verdade
2. Incluir instruções passo a passo
3. Repetir requisitos de produto do PRD
4. Incluir estimativas de tempo
5. Adicionar user stories ou justificativa de negócio

### Documento PLAN - FAÇA:

1. Use uma lista numerada ao longo de todas as fases
2. Formato: **Número. Nome do Componente** - parágrafo de alto nível
3. Descreva O QUE precisa ser feito (1-3 frases)
4. Referencie a spec para detalhes técnicos
5. Agrupe em fases

### Documento PLAN - NÃO FAÇA:

1. Incluir trechos de código ou pseudocódigo
2. Incluir detalhes de implementação (tipos de dado, colunas, métodos)
3. Adicionar seções de teste dentro dos passos
4. Mencionar arquivos de teste ou implementação
5. Repetir decisões de arquitetura da spec
6. Adicionar estimativas de tempo
7. Usar bullets dentro dos passos
8. Incluir níveis de prioridade

---

## Exemplos

### Passo de Plan Correto (Alto Nível)

```markdown
**1. Tickets Model and Migration** - Crie o modelo de banco de dados e a migration para os ingressos de um evento. Configure os relacionamentos com eventos e participantes, com índices apropriados para o lookup de check-in por código e para a contagem de vagas ocupadas.
```

### Passo de Plan Errado (Detalhado Demais)

```markdown
**1. Tickets Model and Migration** - Crie o modelo SQLAlchemy para a tabela `tickets` com campos incluindo `event_id` (uuid, FK para events, ON DELETE CASCADE), `status` (varchar(20), enum: pending/confirmed/declined/cancelled/refunded), `code` (varchar(16), unique)...
```

### Passo de Plan Errado (Vago Demais)

```markdown
**1. Tickets Model** - Crie um modelo para os ingressos com os campos necessários.
```
