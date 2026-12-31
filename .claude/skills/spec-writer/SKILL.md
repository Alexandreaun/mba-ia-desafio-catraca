---
name: spec-writer
description: Gera a especificação técnica de implementação, o plano e o contrato de comportamento para uma ou mais features com base no PRD, na análise do codebase e em clarificação iterativa. O contrato é um arquivo em estilo GWT, agnóstico de stack e de consumidor (`contract.md`), descrevendo a promessa testável da feature. Suporta modo batch para gerar múltiplas features da mesma wave em paralelo.
---

# Feature Specs Writer

Gera especificações técnicas prontas para implementação com base no PRD do projeto e nos padrões existentes no codebase. A skill tem dois modos:

- **Modo single-feature (padrão):** opera em uma feature por vez, identificada pelo seu ID no PRD (F01, F02...), com uma entrevista interativa (Passos 1–7 abaixo).
- **Modo batch:** opera em múltiplas features da mesma wave em paralelo, aceitando automaticamente todas as recomendações da entrevista. Ativado automaticamente quando o input contém múltiplos IDs, uma referência a wave, ou uma mistura dos dois. Veja a seção **Modo Batch** perto do final deste arquivo.

**Output:** TRÊS arquivos são obrigatórios:
1. `spec.md` - Especificação técnica (7 seções)
2. `plan.md` - Plano de implementação (fases e passos)
3. `contract.md` - Contrato de comportamento (superfícies de verificação + itens GWT + manifesto de cobertura); a promessa testável da feature, escrita em linguagem agnóstica de consumidor para que qualquer ferramenta, agente ou humano possa lê-la e executá-la

**Localização do output:** `docs/<feature-id>-<kebab-name>/spec.md`, `docs/<feature-id>-<kebab-name>/plan.md`, e `docs/<feature-id>-<kebab-name>/contract.md`
- O `<kebab-name>` é derivado do nome da feature na Seção 6 do PRD (minúsculas, acentos transliterados — `ç` → `c`, `ã` → `a` —, espaços → hífens, caracteres especiais removidos). Exemplo: `F01. Autenticação e Controle de Acesso` → `docs/F01-autenticacao-e-controle-de-acesso/`.

`contract.md` é um **irmão** de `spec.md`, não um filho: ambos são gerados na mesma execução a partir do mesmo PRD, mas o conteúdo do contrato é fundamentado nos critérios de aceitação da Seção 9 do PRD (não nas escolhas de implementação da spec), de modo que refatorar a implementação nunca afeta o contrato.

---

## Passos de Execução (7 Passos)

Nota: estes são passos internos de execução do agente. O documento de PLANO (output) terá de 1 a 5 fases dependendo da complexidade da feature.

### Passo 1: Resolver Input e Pré-Análise

**1.1: Identificar o PRD e a feature-alvo**

Aceite input livre do usuário. O usuário pode referenciar a feature pelo ID (`F01`), pelo nome (`Autenticação e Controle de Acesso`), pelo caminho (`docs/PRD.md F01`), ou qualquer combinação. Resolva a referência:

- Localize o arquivo do PRD a partir da referência do usuário ou procure por `docs/PRD.md`, `PRD.md`, ou locais convencionais similares. Se existirem múltiplos PRDs plausíveis, pergunte ao usuário qual usar.
- Identifique a feature-alvo dentro do PRD pelo ID ou nome.
- Se o input for ambíguo (ex.: "compra" corresponde a múltiplas features), confirme com o usuário antes de prosseguir.
- Se a feature referenciada não existir no PRD, liste as features disponíveis na Seção 8 e peça ao usuário para esclarecer.

**Flag opcional:** o input pode incluir `create-issue` (em qualquer posição). Quando presente, a skill criará uma issue de rastreamento no GitHub para a feature no Passo 6 sem perguntar. Quando ausente no modo single-feature, o Passo 6 perguntará ao usuário `y/n` antes de criar; quando ausente no modo batch, o plano consolidado do orquestrador (B.4) pergunta uma única vez e a resposta se aplica a todas as features do batch. Veja o **Passo 6** para o fluxo de criação de issue e **Modo Batch** para a interação em batch.

**O PRD é obrigatório.** Se nenhum PRD for encontrado no projeto, pare e instrua o usuário a gerar um primeiro com a skill `prd-writer`. Não recorra a uma entrevista não estruturada.

**1.2: Verificar prontidão de dependências e Foundation features (greenfield)**

Leia a Seção 8 do PRD (Grafo de Dependências). Para cada feature na coluna `Dependencies` da feature-alvo, verifique se ela parece estar implementada no codebase (existem arquivos-fonte correspondentes ao escopo da feature). Se alguma dependência ainda não estiver implementada, avise o usuário: "F<X> depende de F<Y> (ainda não implementado). Continuar mesmo assim?" Prossiga somente se confirmado.

Se o PRD contiver uma subseção **Foundation Features** (no PRD do Catraca: "Features de Foundation") na Seção 8, aplique estas verificações adicionais com base no estado de implementação de cada Foundation feature:

- **Detecção de estado da Foundation (o sinal correto de greenfield):** para cada feature listada em Foundation Features, verifique se ela parece implementada no codebase procurando por um ou mais arquivos de output característicos que a feature deveria criar — por exemplo, um schema ORM ou arquivo de migration para uma Foundation de banco de dados, um módulo de sessão/middleware para uma Foundation de auth, um arquivo de layout/template raiz para uma Foundation de layout, ou qualquer artefato equivalente na stack em uso (framework web, serviço backend, app mobile, etc.). NÃO confie apenas na presença de marcadores genéricos de projeto, como uma pasta de código-fonte ou um arquivo de manifesto/pacote — qualquer ferramenta de scaffolding (`create-next-app`, `rails new`, `django-admin startproject`, etc.) já cria isso, mas as Foundation features do PRD ainda podem estar não implementadas.
  - **Greenfield** = zero Foundation features implementadas até agora.
  - **Foundation parcial** = algumas Foundation features implementadas, outras ainda pendentes.
  - **Foundation completa** = toda Foundation feature está implementada.
- **Cenário 1 — greenfield + a feature-alvo É uma Foundation feature:** prossiga sem aviso extra. Este é o caminho esperado para um projeto greenfield.
- **Cenário 2 — greenfield + a feature-alvo NÃO está em Foundation Features:** avise o usuário: "Este parece ser um projeto greenfield (nenhuma Foundation feature está implementada ainda). F<alvo> não é uma Foundation feature. Foundation features (F<ID>, ...) montam a infraestrutura compartilhada e deveriam ser implementadas primeiro. Recomendo começar por F<primeira-foundation>. Continuar com F<alvo> mesmo assim?" Prossiga somente se confirmado.
- **Cenário 3 — Foundation parcial (algumas Foundation features implementadas, outras pendentes) e o alvo não é uma das Foundations restantes:** liste as Foundation features pendentes e avise: "As Foundation features F<ID1>, F<ID2>... ainda não estão implementadas. Implementar F<alvo> antes delas pode criar conflitos de arquivo no scaffolding. Continuar mesmo assim?" Prossiga somente se confirmado.
- **Foundation completa (codebase maduro para fins de Foundation):** pule todas as verificações específicas de Foundation. A verificação normal de prontidão de dependências acima já é suficiente.

**Nota do Modo Batch:** No Modo Batch, o orquestrador realiza essas verificações de dependência e Foundation uma única vez para todo o batch (B.2 e B.3) e filtra as features antes do dispatch. Os sub-agentes pulam todo prompt "avisar o usuário / Continuar mesmo assim?" deste passo — assuma que a verificação já foi resolvida pelo orquestrador e prossiga.

**1.3: Descoberta de Padrões no Codebase (duas camadas)**

Explore o codebase antes de escrever a spec (antes da entrevista no modo single-feature; antes de aplicar a Política de Auto-Aceite no Modo Batch) para extrair padrões. Isso é obrigatório sempre que o codebase não estiver vazio — não espere o usuário fornecer caminhos.

**Camada 1 — Baseline (piso, não teto):** no mínimo, extraia padrões observáveis nestas categorias. Os exemplos são ilustrativos entre múltiplas stacks — as categorias são a intenção agnóstica de stack.
- Runtime e linguagem (qualquer um — Node, Python, Ruby, Go, Java, .NET, Rust, PHP, etc.)
- Framework e layout do projeto (qualquer um — Next.js/Remix, Django/Flask/FastAPI, Rails, Spring, Phoenix, etc.)
- Banco de dados e acesso a dados (qualquer um — Postgres/MySQL/Mongo/SQLite; Prisma/SQLAlchemy/ActiveRecord/GORM/Entity Framework; SQL puro)
- Estratégia e biblioteca de autenticação
- Estilo de API ou ponto de entrada (REST, GraphQL, RPC, CLI, fila de jobs, event handler — o que o projeto usar) e formato de resposta/erro
- Abordagem de validação (schemas tipados, validadores em runtime, checagens manuais — o que o codebase preferir)
- Framework e estilo de testes (unitários e de integração)
- Tratamento de erros (exceptions, tipos Result, códigos de erro, panic/recover, etc.)
- Estrutura de pastas e convenções de nomenclatura
- **Convenção de seeding de estado persistente** (usada pelos Prerequisites do `contract.md`). Como o projeto organiza dados de teste — migrations + arquivos de seed (`prisma/seed.ts`, `db/seeds/`), funções factory (`tests/factories/`), hooks de setup (`globalSetup`, `beforeAll`), helpers de INSERT, ou algo diferente? Inspecione o código de setup dos testes, pastas de seed/migration, arquivos de factory e `contract.md` existentes em `docs/F*-*/` para identificar o mecanismo dominante.
- **Convenção de caminho de fixtures/input estático** (usada pelos Prerequisites do `contract.md`). Onde ficam os arquivos de dados de teste — `tests/fixtures/`, `__fixtures__/`, `fixtures/`, `cypress/fixtures/`, `playwright/fixtures/`? Por app ou na raiz? Leia primeiro os `contract.md` anteriores; seus caminhos declarados são autoritativos quando presentes.
- **Convenção de configuração de teste** (usada pelos Prerequisites do `contract.md`). `.env.test`, `config/test/`, blocos específicos do framework — o arquivo (ou esquema) que o test runner lê para variáveis de ambiente e flags.
- **Convenção de mock / dependência externa** (usada pelos Prerequisites do `contract.md`). `tests/mocks/`, handlers MSW, stubs mountebank, etc. Descoberta quando os itens eventualmente exigirem externos simulados.

**Camada 2 — Exploração ampla (também obrigatória):** além do baseline, capture qualquer padrão adicional observado que possa informar a implementação — decisões arquiteturais, idiomas do codebase, abstrações recorrentes, logging/observabilidade, gestão de configuração, convenções de deploy, internacionalização, acessibilidade, qualquer coisa. Não se restrinja à lista baseline. Um relatório completo em um projeto médio tipicamente tem de 8 a 15 padrões.

**1.4: Tratamento de codebase vazio**

Se o codebase estiver vazio ou tiver apenas scaffolding (ex.: só `package.json` com defaults, sem implementação em `src/` ainda), pule a descoberta das Camadas 1/2 e, em vez disso, planeje perguntar questões transversais de stack inline durante o Passo 2 (essas perguntas serão feitas apenas uma vez — na primeira feature. Features subsequentes encontrarão as respostas no codebase).

**Nota do Modo Batch:** No Modo Batch não há entrevista do Passo 2. Aplique a linha "Bootstrap de codebase vazio" da Política de Auto-Aceite: recorra às melhores práticas da indústria para a stack detectada (ou para o scaffolding existente, se houver), e documente toda escolha de bootstrap explicitamente na seção Assumptions/Decisions da spec.

**1.5: Ler os dados da feature no PRD**

Extraia a definição completa da feature-alvo no PRD e carregue-a como contexto para a spec (usado pela entrevista no modo single-feature, e pela Política de Auto-Aceite no Modo Batch):
- Nome e ID da feature
- Bloco Consumes (se presente)
- Bloco Provides (se presente)
- Bloco Core Scope (se presente)
- Bloco Full Scope additions (se presente)
- Capabilities
- Experience
- Error Handling (se presente)
- Critérios de aceitação por feature da Seção 9
- Critérios de Integração Cross-Feature da Seção 9 que referenciam esta feature (seja como consumidora ou provedora)

**1.6: Apresentar o entendimento ao usuário**

```
Com base na minha análise, entendo que você quer implementar:

**Feature:** F<ID>. <Nome>
**Resumo Técnico:** [1-2 frases derivadas de Capabilities + Experience do PRD]
**Padrões observados no codebase:** [resumo dos achados da Camada 1 + Camada 2, ou "codebase vazio — será feito bootstrap"]
**Contexto do PRD carregado:** Consumes, Provides, Core Scope, Full Scope, Capabilities, Experience, Error Handling, critérios de aceitação

Preciso esclarecer algumas decisões técnicas que o PRD e o codebase ainda não respondem.
```

**Nota do Modo Batch:** Sub-agentes pulam este passo — não há um usuário interativo para quem apresentar. O plano consolidado do orquestrador (B.4) cobre o entendimento compartilhado do batch.

### Passo 2: Entrevista

**Override do Modo Batch:** No Modo Batch, este passo inteiro é substituído pela Política de Auto-Aceite (veja a seção Modo Batch). Sub-agentes pulam o Passo 2 e seguem direto para o Passo 3 com os defaults de Auto-Aceite aplicados. Toda instrução "pergunte ao usuário" abaixo se torna "aplique o default de Auto-Aceite e documente a escolha nas assumptions da spec".

Entreviste o usuário incansavelmente sobre cada aspecto deste plano até chegarmos a um entendimento compartilhado. Percorra cada ramo da árvore de design, resolvendo as dependências entre decisões uma a uma. Para cada pergunta, forneça sua resposta recomendada.

Faça as perguntas uma de cada vez.

Se uma pergunta puder ser respondida explorando o codebase ou lendo o PRD, explore ou leia em vez de perguntar.

**Pergunta de escopo (pergunte primeiro, quando aplicável):** Se a feature tiver tanto o bloco `Core Scope` quanto `Full Scope additions` no PRD, pergunte: "A spec deve cobrir apenas o Core Scope, ou Core + Full Scope additions?". Se apenas um dos blocos estiver presente, ou nenhum, pule esta pergunta e assuma o escopo completo da feature.

**Clarificação de quality gates (pergunte em segundo lugar, após a pergunta de escopo):** Detecte os quality gates do projeto a partir do contexto de projeto já ao seu alcance (o harness injetou o `CLAUDE.md` e docs do projeto; manifestos como `package.json`, `Makefile`, `Taskfile`, `pyproject.toml`, etc., são legíveis). Apresente a lista detectada ao usuário: "Detectei estes quality gates no projeto — confirme ou edite a lista antes de eu escrever `## Quality gates` no contrato." Cada entrada detectada deve ter um nome, o comando literal a executar, e uma descrição de uma linha do que significa passar. Aceite as edições do usuário (adições, remoções, reordenações, correções de comando, reescritas de descrição) antes de continuar. Se nenhum gate for encontrado, pergunte: "Não detectei quality gates neste projeto. Pular a seção `## Quality gates` no contrato?" — o usuário pode recusar (nesse caso peça para ditar os gates inline) ou aceitar (a seção é omitida por completo do contrato gerado).

**Regra anti-redundância:** NÃO pergunte sobre nada já observável em:
- A definição da feature no PRD (Consumes, Provides, Core Scope, Capabilities, Experience, Error Handling)
- Os critérios de aceitação do PRD para esta feature
- Os padrões do codebase descobertos no Passo 1.3
- Um `spec.md` ou `plan.md` previamente gerado para outra feature no mesmo projeto (quando existirem e forem relevantes)

Foque a entrevista em decisões que o PRD e o codebase **não** respondem: arquitetura interna, detalhes do schema do banco de dados (colunas, índices, constraints), assinaturas de endpoint, regras de validação não especificadas em Capabilities, nomenclatura de novos arquivos, escolha entre bibliotecas quando os padrões não estão estabelecidos, edge cases não cobertos por Error Handling.

**Especificações parciais do PRD:** Quando o PRD menciona uma capability mas omite um detalhe específico (ex.: "código único do ingresso" sem especificar o alfabeto ou o tamanho do código), pergunte pelo detalhe faltante em vez de assumir um default.

**Bootstrap de codebase vazio:** Se o Passo 1.4 sinalizou codebase vazio, pergunte questões transversais de stack inline durante este passo (framework, ORM, auth, estilo de API, validação, testes, tratamento de erros, estrutura de pastas). Assim que a primeira feature for implementada, o codebase se torna a referência para as features subsequentes.

### Passo 3: Resumo e Assumptions

Após receber as respostas:
- Resuma as decisões técnicas tomadas
- Liste as assumptions derivadas do PRD, dos padrões do codebase e das respostas da entrevista
- Anote explicitamente quais blocos do PRD informaram quais partes da spec (rastreabilidade)

**Nota do Modo Batch:** No Modo Batch não há respostas de entrevista. Trate cada default de Auto-Aceite aplicado como se fosse uma resposta de entrevista — liste-o nas assumptions, nomeie a linha da política que o produziu, e sinalize para que o usuário possa revisar e sobrescrever depois. A rastreabilidade aos blocos do PRD funciona da mesma forma que no modo single-feature.

### Passo 4: Gerar Documentos

**Anuncie:** "Gerando TRÊS documentos: SPEC, PLAN e CONTRACT..."

**Orientação de escala por complexidade:**
- trivial: 1-2 fases, 2-4 passos
- simples: 2-3 fases, 5-8 passos
- médio: 3-4 fases, 10-15 passos
- complexo: 4-5 fases, 15-25 passos

Nota: a profundidade do documento SPEC (schemas, índices, migrations) escala com a complexidade. Os passos do PLAN são sempre de alto nível independente da complexidade.

**4.1: Gerar SPEC**:
- Escale as seções com base no COMPLEXITY_LEVEL:
  - trivial/simples: pule API Contracts e Data Model se não aplicável
  - médio/complexo: todas as 7 seções obrigatórias
- Escale a profundidade dentro das seções com base na complexidade
- Inclua exemplos em JSON, migrations SQL, especificações de teste
- **Conteúdo da seção Testing Strategy:** descreva arquivos de teste, funções de teste, testes de frontend e cenários E2E como orientação de implementação para quem for escrever o código. **Não inclua uma tabela "Acceptance test mapping (PRD Section 9)", não anexe uma coluna "Acceptance criterion covered" a sub-tabelas de E2E ou outras, e não anote ACs cross-feature como "OUT OF SCOPE" dentro de spec.md.** O mapeamento AC ↔ verificação é gerado separadamente no Coverage Manifest do `contract.md` no passo 4.3, que é a única fonte de verdade para esse vínculo. O filtro cross-feature é codificado silenciosamente por quais ACs entram no Coverage Manifest — nunca por uma anotação dentro da spec.
- **Se FEATURE_CROSS_CUTTING existir:** inclua as preocupações cross-cutting integradas na seção Scope:
  ```
  **Included:**
  - Funcionalidade principal da feature
  - Integrado das preocupações cross-cutting:
  ```

**Mapeamento PRD → SPEC (aplique consistentemente em todas as specs):**

| Bloco do PRD | Destino no Spec.md |
|-----------|---------------------|
| Consumes | Scope (contratos de input) + API Contracts (quando o input chega via API) |
| Provides | Scope (contratos de output) + API Contracts (quando o output é exposto via API) |
| Core Scope | Scope → "Included" |
| Full Scope additions | Scope → "Deferred" (quando o usuário escolheu apenas Core) ou "Included" (quando escolheu Core + Full) |
| Capabilities | Requirements / Business Rules |
| Experience | Requirements / UX Flows |
| Error Handling | Seção Error Handling |

**Nota sobre os critérios de aceitação da Seção 9 do PRD:** os ACs da Seção 9 NÃO são mapeados dentro de `spec.md`. A única fonte de verdade para o mapeamento AC ↔ verificação é o Coverage Manifest do `contract.md` (texto literal do AC → IDs dos itens que o cobrem). A seção Testing Strategy do `spec.md` ainda lista arquivos de teste, testes de frontend e cenários E2E como orientação de implementação, mas NÃO carrega uma tabela "AC ↔ test" nem qualquer coluna que ligue cenários a ACs. Critérios de Integração Cross-Feature (que referenciam esta feature) também vivem no contrato que os possui, nunca na spec desta feature. Essa separação permite que o implementador foque em estrutura/arquitetura (spec) e o avaliador do contrato possua a verificação comportamental (contract).

**4.2: Gerar PLAN**:
- Seção Prerequisites
- Fases com passos numerados (1-3 frases cada, alto nível)
- Descreva O QUE fazer, referencie a spec para o COMO

**4.3: Gerar CONTRACT**:
- Leia o formato completo, o catálogo de superfícies, o schema de item, as guard-rails, as regras de Prerequisites e as regras de coverage-manifest em `references/contract-template.md`. Esse template é a única fonte de verdade para a estrutura do `contract.md` — não improvise a estrutura.
- **Filtre os ACs da Seção 9 do PRD contra o bloco `Included` do spec.md da feature antes de gerar os itens.** ACs cujo comportamento de verificação pertence inteiramente a outra feature (seja downstream desta, irmã na mesma wave, ou em qualquer outro lugar do PRD) são descartados silenciosamente — não entram no manifesto, não geram itens, e não produzem avisos de console durante a geração. O conjunto restante são os "ACs in-scope". Princípio: todo item deve ser testável com esta feature + o fecho de dependências da Seção 8 do PRD implementado; itens que exijam features FORA do fecho de dependências para verificar seu comportamento não devem ser gerados. (Quando o comportamento do AC é desta feature, mas sua configuração de teste natural exigiria infraestrutura externa, não descarte o AC — mantenha-o e aplique o Preparation Pattern na regra de fecho de dependências abaixo.)
- Detecte quais superfícies se aplicam (`Service`, `HTTP API`, `CLI`, `UI`, `Worker`, `Event`, `E2E`) inspecionando Capabilities, Experience e Provides do PRD em busca de sinais de superfície. No modo single-feature, pergunte durante a entrevista quando ambíguo. No Modo Batch, assuma por default "todas as superfícies com ao menos um sinal do PRD" e documente a decisão nas Assumptions.
- Aplique a **Service Admission Rule** estritamente: emita `## Service` apenas quando houver um consumidor real fora desta feature. Nunca a emita para helpers internos, VOs, entidades, ou itens por classe.
- Gere itens com as quatro guard-rails no `then` (coesão de superfície, atomicidade de ação, limite flexível de ~5 bullets, bullet atômico). Use `Common given:` por capability para evitar repetição.
- Os IDs de item seguem `<SURFACE>-<CAPABILITY>-<NN>` (sem prefixo do ID da feature). Códigos de superfície: `SVC`, `API`, `CLI`, `UI`, `WRK`, `EVT`, `E2E`.
- Construa o **Coverage Manifest** no topo (depois de Prerequisites) mapeando todo AC in-scope da Seção 9 do PRD aos IDs dos itens que o cobrem. A primeira coluna carrega o **texto literal do AC do PRD**, não um ID sintético.
- Construa a seção **Prerequisites** como a primeira seção `##` sob o título (a linha itálica de regeneração abaixo do título não é uma seção), posicionada acima do Coverage Manifest. Derive condições prospectivas sem inspecionar o sistema de arquivos (a implementação ainda não existe); use as convenções do projeto capturadas no Passo 1.3 para ancorar caminhos e mecanismos.
- Construa a seção **Quality gates** logo depois de `## Prerequisites` e antes de `## Coverage Manifest`. Renderize cada gate confirmado na clarificação do Passo 2 como um bullet no formato `- **<nome>** — \`<comando>\` — <descrição de uma linha do que significa passar>`. Abra a seção com um parágrafo curto dizendo "Cada gate deve passar para que a feature seja considerada pronta" — descreva apenas o comportamento, nunca nomeie um executor (sem "o avaliador executa", sem vocabulário de fail-fast, sem prescrição de ordem de execução). Se o usuário recusou a seção na clarificação do Passo 2 (nenhum gate detectado e nenhuma lista manual fornecida), omita a seção por completo — não renderize um placeholder vazio.
- Use as **cinco subseções fixas** nesta ordem, omitindo qualquer uma sem entradas (sem placeholder "none."): `Runtime services`, `Persistent state`, `Static inputs`, `Configuration`, `External dependencies`.
- **`Persistent state` e `Static inputs` NUNCA são confundidos.** Persistent state cobre entidades/contas/linhas/mensagens/tokens que devem existir *dentro* do store/fila do sistema (declarativo O QUE — a convenção de seeding do projeto dita o COMO). Static inputs cobre arquivos que os itens referenciam por caminho (a convenção de caminho de fixture do projeto dita ONDE no disco). Uma conta pertence a Persistent state, nunca a Static inputs. Um payload JSON de compra da API de parceiros pertence a Static inputs, nunca a Persistent state.
- **Reutilize as convenções descobertas do projeto, nunca invente caminhos ou mecanismos.** Caminhos de static-input vêm da convenção de caminho de fixture do projeto descoberta no Passo 1.3 e declarada por contratos anteriores em `docs/F*-*/`. Entradas de persistent-state são escritas declarativamente; o implementador as cumpre via a convenção de seeding do projeto descoberta no Passo 1.3. Entradas de Configuration seguem a convenção de test-config do projeto. External dependencies seguem a convenção de mock do projeto.
- **Regra de fecho de dependências para Prerequisites (independência vs. preparação).** Toda entrada de Prerequisites DEVE ser satisfazível a partir das próprias entregas desta feature OU de features no **fecho de dependências** desta feature na Seção 8 do PRD (esta feature + suas dependências declaradas + as dependências transitivas delas). Nunca declare um prereq que exija uma feature **fora** desse fecho para ser implementado — mesmo quando a feature externa está na mesma wave ou parece "logicamente relacionada". A tabela de dependências da Seção 8 é a única fonte autoritativa do que esta feature pode depender.

  Quando um AC in-scope descreve o comportamento de superfície desta própria feature, mas sua configuração de teste natural normalmente precisaria de infraestrutura de uma feature fora do fecho (caso típico: uma feature irmã que constrói auth, sessões, pagamentos, armazenamento de arquivos, etc.), aplique o **Preparation Pattern**:

  1. Confirme que o AC descreve o comportamento de superfície DESTA feature. Se na verdade descreve uma integração em nível de sistema com outra feature, descarte-o como cross-feature (o filtro já existente do Passo 4.3 lida com isso).
  2. Trate a infraestrutura faltante como um stub/override/flag que ESTA feature entrega como parte do seu próprio escopo — não como um estado do mundo real que a feature irmã produz.
  3. Formule o prereq em torno do mecanismo interno-a-F, nunca em torno do estado real da feature irmã.

  Exemplo concreto. F05 (API de Parceiros, deps: F03) tem o AC "consultar o status e o código de um ingresso vendido por qualquer canal". A compra pela vitrine é entregue por F04 (deps: F02, F03), que está **fora** do fecho de dependências de F05 (F05 + F03 + F01). ERRADO: declarar `ingresso-vitrine — existe como um ingresso comprado pelo fluxo de compra da vitrine`, o que exige F04 implementado. CERTO: declarar uma entrada de `Persistent state` como `ingresso-vitrine — existe com código conhecido, status confirmado e canal vitrine, criado diretamente pela convenção de seeding do projeto sobre o schema de ingressos que F05 já entrega`. F05 entrega o schema e o seed do ingresso; o contrato é exercitável com F05 e suas dependências.

  Racional: o contrato de uma feature deve ser exercitável quando apenas esta feature + suas dependências declaradas estiverem implementadas. Se não for, ou (a) o contrato alcançou algo fora do seu escopo declarado e o prereq está errado, ou (b) o AC é genuinamente cross-feature e deveria ter sido filtrado no Passo 4.3.
- **Greenfield (nenhuma convenção encontrada):** no modo single-feature, levante a pergunta durante a entrevista ("Onde devem ficar as fixtures? Como os dados de teste são semeados? Qual arquivo de env o test runner lê?"). No Modo Batch, aplique o default mais comum para a stack detectada (ex.: `tests/fixtures/` para projetos Node/Vitest) e documente cada convenção escolhida nas Assumptions da spec. Features subsequentes no mesmo projeto reutilizam a escolha.
- Cite os itens consumidores na cláusula `Used by:` de cada entrada de Persistent state e Static inputs. Os itens referenciam essas entradas por handle (nome da conta, caminho do arquivo) em seus `given` e `when`.
- Escreva Prerequisites em linguagem agnóstica de consumidor — nunca nomeie "o agente implementador" ou "o avaliador"; apenas declare as condições.
- ACs subjetivos (identidade visual, julgamento qualitativo) são cobertos por um item placeholder carregando `notes: subjective; manual review only`.
- Critérios de integração cross-feature da Seção 9 do PRD NÃO estão no manifesto desta feature; pertencem ao contrato da feature que os possui.

Use os seguintes templates: `references/feature-template.md` (para spec/plan) e `references/contract-template.md` (para contract).

**Anuncie:** "Três documentos elaborados. Validando cobertura..." (o salvamento efetivo depende de o Passo 5 passar, incluindo o hard coverage gate do contrato).

### Passo 5: Validar e Salvar

**Validar antes de salvar:**

Documento SPEC:
- [ ] Seções obrigatórias presentes (todas as 7 para médio/complexo, pular API/DB se N/A para trivial/simples)
- [ ] Component overview tem caminhos de arquivo completos
- [ ] API contracts têm exemplos em JSON (se incluído)
- [ ] Data model tem tipos de coluna, índices, constraints (se incluído)
- [ ] Testing strategy tem funções de teste específicas
- [ ] Blocos do PRD mapeados corretamente conforme a tabela PRD → SPEC
- [ ] Consumes/Provides do PRD refletidos em Scope ou API Contracts
- [ ] **Nenhum mapeamento AC ↔ test em spec.md.** Testing Strategy lista arquivos de teste / testes de frontend / cenários E2E apenas como orientação de implementação; nenhuma tabela "Acceptance test mapping (PRD Section 9)", nenhuma coluna "Acceptance criterion covered" em qualquer sub-tabela, nenhuma rastreabilidade por AC dentro de spec.md. O mapeamento AC ↔ verificação vive exclusivamente no Coverage Manifest do `contract.md`.
- [ ] A seção PRD Traceability não contém uma linha apontando texto de AC para dentro de spec.md (o Coverage Manifest em `contract.md` é canônico para esse vínculo)

Documento PLAN:
- [ ] Passos numerados ao longo das fases
- [ ] Formato: **N. Componente** - Parágrafo de alto nível (1-3 frases)
- [ ] Passos descrevem O QUE, não COMO (a spec tem os detalhes)

Documento CONTRACT:
- [ ] O título é seguido por uma linha itálica de regeneração (`*Generated by spec-writer. Hand edits are overwritten on regeneration.*`), não por um comentário HTML
- [ ] A primeira seção `##` sob o título é `## Prerequisites` (a linha itálica de regeneração não é uma seção); ela fica acima do Coverage Manifest e usa as **cinco subseções fixas** em ordem (`Runtime services`, `Persistent state`, `Static inputs`, `Configuration`, `External dependencies`), omitindo qualquer uma sem entradas
- [ ] Prerequisites são escritos como condições prospectivas, nunca como snapshots do estado atual. A formulação suporta duas leituras sem privilegiar nenhuma: (a) para quem está construindo a feature, prerequisites são entregas a produzir junto com o código; (b) para quem exercita o contrato depois, prerequisites são precondições a verificar antes de rodar os itens
- [ ] O conteúdo gerado é agnóstico de consumidor: o contrato nunca nomeia "o agente implementador", "o avaliador", "o agente avaliador", ou qualquer ferramenta específica — ele descreve comportamento, não quem o executa
- [ ] `Persistent state` e `Static inputs` não são confundidos — contas/linhas/sessões/tokens nunca aparecem sob `Static inputs`; arquivos nunca aparecem sob `Persistent state`
- [ ] Entradas de `Persistent state` são declarativas ("org-a existe com atributos X"), nunca operacionais ("rode este seed file" / "execute este SQL")
- [ ] Caminhos de `Static inputs` seguem a convenção de caminho de fixture descoberta do projeto (coincidindo com declarações anteriores de `docs/F*-*/contract.md` e pastas de fixture existentes); nenhum caminho ad-hoc inventado
- [ ] Todo handle referenciado em `given` ou `when` de qualquer item (nomes de conta, caminhos de arquivo) tem uma declaração correspondente na subseção de Prerequisites apropriada
- [ ] Nenhuma declaração em `Persistent state` ou `Static inputs` está sem ao menos um item consumidor em sua cláusula `Used by:` (sem declarações órfãs)
- [ ] **Checagem de fecho de dependências.** Toda entrada de Prerequisites (em todas as cinco subseções) é satisfazível a partir das próprias entregas desta feature ou de features dentro do fecho de dependências da Seção 8 do PRD desta feature. Nenhuma entrada referencia um estado real, conta, sessão, capability, ou conceito de runtime que apenas uma feature FORA do fecho produziria. Quando a configuração de teste natural de um AC in-scope precisaria de infraestrutura externa, o prereq descreve um stub/override/flag interno-a-F (o Preparation Pattern), não o estado real da feature externa.
- [ ] Se `## Quality gates` estiver presente, ela fica entre `## Prerequisites` e `## Coverage Manifest`; cada entrada segue `- **<nome>** — \`<comando>\` — <descrição>`; o preâmbulo da seção descreve apenas comportamento e nunca nomeia um executor (sem "o avaliador", sem vocabulário de fail-fast, sem prescrição de ordem de execução); quando nenhum gate foi detectado e o usuário recusou ditar algum, a seção é omitida por completo (sem placeholder vazio)
- [ ] `## Coverage Manifest` é a próxima seção `##` depois de `## Prerequisites` (quando não há Quality gates) ou de `## Quality gates` (quando presente) e mapeia o texto literal dos ACs in-scope da Seção 9 do PRD → IDs dos itens que os cobrem
- [ ] Nenhuma linha do manifesto referencia um AC cuja verificação está fora do escopo `Included` do spec.md da feature (ACs cross-feature foram descartados silenciosamente como parte da geração)
- [ ] Toda seção de superfície de nível superior corresponde a uma superfície do catálogo (`Service`/`HTTP API`/`CLI`/`UI`/`Worker`/`Event`/`E2E` ou uma extensão documentada)
- [ ] Toda seção de superfície tem uma linha `Verification mode:` diretamente abaixo do heading
- [ ] `## Service` (se presente) nomeia um consumidor real fora desta feature; nenhum item por classe/VO/helper em lugar algum
- [ ] Sub-headers carregam vocabulário de capability, não vocabulário de superfície-entidade (sem `### POST /auth/register`, sem `### /login page`)
- [ ] Todo item tem `id`, `given`, `when`, `then` (nessa ordem); `notes` apenas quando necessário
- [ ] IDs de item são únicos no arquivo e seguem `<SURFACE>-<CAPABILITY>-<NN>` (sem prefixo do ID da feature)
- [ ] Nenhum `then` de item excede ~5 bullets sem justificativa clara; nenhum excede 10
- [ ] Nenhum bullet esconde múltiplas observações via conjunções "and"
- [ ] Todo item é testável com esta feature + seu fecho de dependências da Seção 8 do PRD implementado. Nenhuma verificação de comportamento de item depende de uma feature fora desse fecho (consumidores downstream E irmãs incluídos). A configuração de teste que naturalmente precisaria de infraestrutura externa é satisfeita via o Preparation Pattern, não referenciando a feature externa diretamente.
- [ ] Nenhum anti-padrão de `references/contract-template.md` § "Anti-patterns to refuse" está presente (nenhum `then` que reafirma o `when`, nenhum item por classe, nenhuma configuração operacional vazando para `given`, nenhum bullet "test passes" / "function is called", nenhuma linha de manifesto com "Covered by" vazio, nenhuma referência a fixture sem uma declaração em Prerequisites)

**Hard coverage gate:** antes de salvar, verifique que todo critério de aceitação **in-scope** da Seção 9 do PRD para esta feature (ou seja, todo AC que sobreviveu ao filtro cross-feature no Passo 4.3) aparece no Coverage Manifest com ao menos um ID de item cobrindo-o. Se algum AC in-scope tiver cobertura zero, aborte e não salve NADA (nem spec, nem plan, nem contract). Imprima:

```
ERROR: contract coverage gap for F<ID>. The following in-scope PRD Section 9 acceptance
criteria have no covering item:
  - "<verbatim AC text>"
  - "<verbatim AC text>"
Either generate covering items, or revise the PRD/spec if the AC is no longer
applicable to this feature.
```

Abortar os três arquivos (não apenas o contract) mantém a pasta da feature consistente.

**Salve os três arquivos em `docs/<feature-id>-<kebab-name>/spec.md`, `plan.md`, e `contract.md`.** Crie a pasta se ela não existir. Verifique os três arquivos com a ferramenta Read.

### Passo 6: Criação de Issue (opcional)

Depois que o Passo 5 salvar os três arquivos com sucesso, decida se deve abrir uma issue de rastreamento no GitHub para esta feature.

**6.1 — Decidir se deve criar.**

- Se a flag `create-issue` estava presente no input → siga para 6.2 sem perguntar.
- Se ausente (modo single-feature) → pergunte ao usuário: `"Criar uma issue no GitHub para F<ID> <Nome da Feature>? (y/n)"`. Siga para 6.2 apenas com `y` / `yes` / `sim`. Qualquer outra resposta (ou `n`) pula a criação por completo; vá para o Passo 7.
- Se ausente (Modo Batch) → o orquestrador já perguntou uma vez em B.4 e propagou a decisão. O sub-agente trata a ausência aqui como "não criar", pois o orquestrador só encaminha `create-issue` quando o usuário optou por isso. Pule para o Passo 7.

**6.2 — Detectar issue aberta existente.**

Busque no GitHub uma issue aberta cujo título comece com `[F<ID>]`:

```
gh issue list --search "[F<ID>] in:title" --state open --json number,url --limit 5
```

- **Uma correspondência aberta** → pule a criação. Registre a URL existente para o output do Passo 7.
- **Múltiplas correspondências abertas** → use a primeira; registre em `Soft-fails`: `"multiple open issues with [F<ID>] prefix; reporting only #<first-number>"`.
- **Apenas correspondências fechadas OU nenhuma correspondência** → siga para 6.3 (criar nova). Uma issue fechada significa que o ciclo anterior desta feature já foi entregue; a nova spec merece uma issue nova.

**6.3 — Construir título e corpo.**

Fontes para os placeholders (espelhando a disciplina de corpo de PR do orquestrador — sem releitura duplicada):

- **`<Feature Name>`** — da entrada da Seção 6 do PRD já carregada no Passo 1.5; caso contrário, derive do nome da pasta da feature (`F<ID>-<kebab>` → remova o prefixo, substitua hífens por espaços, title-case).
- **`<verbatim AC text>`** — os critérios de aceitação por feature da Seção 9 do PRD (já carregados no Passo 1.5).
- **`<dependencies>`** — da tabela de dependências da Seção 8 do PRD para esta feature (já carregada no Passo 1.5).
- **`<wave>` / `<priority>`** — da Seção 8 do PRD (mesma linha).
- **`<2–3 sentence summary>`** — as primeiras 1–2 frases de `Capabilities` mais, se necessário, uma frase de `Experience`, da Seção 6 do PRD.

Título:
```
[F<ID>] <Feature Name>
```

Template do corpo:

````markdown
## Summary

Implements **F<ID>: <Feature Name>**.

<2–3 sentence summary derived from PRD Capabilities + Experience>

## Acceptance Criteria

- [ ] <verbatim AC text from PRD Section 9>
- [ ] <verbatim AC text from PRD Section 9>
...

## Dependencies

- F<dep-ID>: <dep name>
- ...

(or "None" if no dependencies)

## Wave & Priority

- Wave: <N>
- Priority: <1|2|3>

## Documents

- Spec: `docs/F<ID>-<name>/spec.md`
- Plan: `docs/F<ID>-<name>/plan.md`
- Contract: `docs/F<ID>-<name>/contract.md`
- PRD section: `docs/PRD.md` § F<ID>

---

🤖 Auto-generated. Every acceptance criterion above will be verified end-to-end against the contract.
````

**6.4 — Criar a issue.**

```
gh issue create --title "<title>" --body "$(cat <<'EOF'
<body content>
EOF
)"
```

Capture a URL da issue retornada. NÃO adicione labels, assignees, milestones, ou projects — nenhum é definido por default. Times que quiserem isso configuram os defaults do repositório no GitHub ou aplicam manualmente após a criação.

**6.5 — Tratamento de falha.** Se `gh` sair com código não-zero (auth, rede, gh não instalado, repo não conectado), NÃO aborte a execução. Os três arquivos já foram salvos — essa é a entrega principal da skill. Registre em `Soft-fails`: `"issue not created: <gh stderr excerpt>; run manually: gh issue create --title \"<title>\" --body-file <path-to-body>.md"`. Continue para o Passo 7.

### Passo 7: Resultado do Output

Informe os caminhos dos arquivos de spec, plan e contract, o nível de complexidade da feature, o número de fases no plano, e a contagem de itens do contrato por superfície (ex.: "Contract: 14 items across HTTP API (8), UI (4), E2E (2); 9/9 PRD ACs covered").

---

## Modo Batch

Gera specs para múltiplas features da mesma wave em paralelo, aceitando automaticamente todas as recomendações da entrevista. Este modo é um wrapper fino de orquestração sobre os Passos 1–7: os sub-agentes rodam o fluxo completo single-feature; o orquestrador apenas resolve o input, valida, despacha e reporta.

### Ativação

A skill entra em Modo Batch automaticamente quando o input corresponde a qualquer uma destas formas:
- Múltiplos IDs de feature: `F02 F05`
- Referência a wave: `wave 3`
- Mistura dentro da mesma wave: `wave 3 F05`
- Múltiplos nomes de feature, ou nomes misturados com IDs, desde que todos se resolvam para a mesma wave

Input de feature única (ex.: `F04`, `Compra de Ingressos na Vitrine`) continua usando o fluxo interativo (Passos 1–7).

### Regra de mesma wave

Todas as features em um único batch devem pertencer à mesma wave (conforme a Seção 8 do PRD).

- Input cross-wave (ex.: `wave 3 wave 4`, ou `F05 F04` onde F05 é wave 3 e F04 é wave 4) é rejeitado. Mensagem: "Features de waves diferentes não podem ser geradas no mesmo batch. Specs de waves posteriores são mais ricas quando geradas depois que waves anteriores estão implementadas, pois o codebase acumula mais padrões. Rode a wave N primeiro."
- Misturar `wave N` com nomes/IDs extras de feature só é permitido se toda feature listada pertencer à wave N. Qualquer exceção dispara a mesma rejeição.
- Número de wave desconhecido → rejeite, listando as waves disponíveis da Seção 8.
- ID/nome de feature desconhecido → rejeite, listando as features disponíveis.

### Fluxo de orquestração

O Passo 1 (Resolver Input e Pré-Análise) é adaptado para o contexto de batch como descrito abaixo. Os Passos 2–7 NÃO são executados pelo orquestrador — eles rodam dentro de cada sub-agente, um por feature, conforme a Política de Auto-Aceite.

**B.1: Resolver o batch**

- **Localize o PRD** usando as regras do Passo 1.1 (caminho fornecido pelo usuário, `docs/PRD.md`, `PRD.md`, ou similar). Se nenhum PRD for encontrado, pare e direcione o usuário para `prd-writer`. Se existirem múltiplos PRDs plausíveis, pergunte ao usuário qual usar ANTES de continuar — esta é a primeira pausa interativa possível no orquestrador.
- Parseie o input em uma lista de features-alvo (expanda waves, mescle listas, remova duplicatas).
- Se o PRD não tiver uma subseção `Execution Waves` (no PRD do Catraca: `Waves de Execução`) na Seção 8 e o input referenciar uma wave (ex.: `wave 3`), rejeite com: "Referências a wave exigem uma subseção 'Execution Waves' na Seção 8 do PRD, que este PRD não tem. Use IDs de feature diretamente ou atualize o PRD." Não tente sintetizar waves.
- Se algum nome de feature no input for ambíguo (corresponder a múltiplas features no PRD, ex.: "eventos" corresponde a F02 e F03), liste os candidatos ao usuário e peça desambiguação ANTES de prosseguir com o restante de B.1. Esta é a segunda pausa interativa possível antes do plano consolidado.
- Se algum ID ou nome de feature não existir no PRD, rejeite com a lista de features disponíveis.
- Valide a regra de mesma wave.
- Para cada alvo, verifique se `docs/<feature-id>-<kebab-name>/spec.md`, `plan.md`, ou `contract.md` já existe. Marque tais features como "já tem spec/plan/contract" (tratadas como uma unidade — os três arquivos compartilham o ciclo de vida).

**B.2: Classificação de Greenfield e Foundation**

Aplique a detecção de estado de Foundation do Passo 1.2 uma única vez para o batch inteiro. Classifique cada feature-alvo como:
- **Foundation, não implementada** → deve rodar sequencialmente (o scaffolding compartilhado impede paralelismo).
- **Não-Foundation, ou Foundation já implementada** → elegível para o pool paralelo.

**B.3: Prontidão de dependências**

Para cada feature-alvo, verifique suas dependências no PRD (Seção 8). Se uma dependência não estiver implementada E não estiver ela mesma no batch atual, marque a feature como "dependência faltando — vai abortar". Dependências satisfeitas por outras features no mesmo batch são aceitáveis (serão especificadas juntas; a ordem de implementação é decisão do usuário).

**B.4: Apresentar o plano consolidado e aguardar confirmação**

Mostre o plano e aguarde confirmação explícita. Template default:

```
Batch plan for <input>:
- F02 Vitrine de Eventos (full scope — no Core/Full split) — new
- F05 API de Parceiros (full scope — no Core/Full split) — already has spec (skip / regenerate?)

Mode: parallel (N sub-agents)   # or "sequential (Foundation detected)" when applicable
Codebase state: Foundation complete   # or greenfield / Partial Foundation
Auto-accept: all spec-writer recommendations will be applied
Destination: docs/F02-vitrine-de-eventos/, docs/F05-api-de-parceiros/

OK to proceed? (yes/no)
```

Tag de escopo por feature (escolha a correta conforme o formato do PRD):
- `(Core only)` — o PRD da feature tem tanto o bloco `Core Scope` quanto `Full Scope additions` (Auto-Accept escolhe Core).
- `(full scope)` — o PRD da feature tem apenas um dos blocos de escopo, então Core e Full são o mesmo.
- `(full scope — no Core/Full split)` — o PRD da feature não tem nenhum dos blocos; a feature inteira está em escopo.

Tags de status por feature: `new`, `already has spec (skip / regenerate?)`, `dependency missing — will abort`, `Foundation, will run sequentially`, `already implemented (Foundation), skipping`.

Prossiga apenas com "yes" explícito. Com "no" ou qualquer resposta negativa/ambígua, aborte limpo sem despachar sub-agentes e sem criar nenhum arquivo. Se o usuário quiser mudar o plano, ele reinvoca a skill com input atualizado. Features marcadas "already has spec" são puladas por default; o usuário pode pedir regeneração explicitamente na resposta de confirmação (ex.: "yes, regenerate F05").

**Prompt de criação de issue (apenas quando a flag `create-issue` NÃO estava no input do batch):** depois que o usuário responder "yes" ao plano consolidado acima, faça mais uma pergunta: `"Também criar uma issue no GitHub por feature neste batch? (y/n)"`. A resposta se aplica a **todas** as features do batch — os sub-agentes não perguntam individualmente. Registre a resposta:
- `y` / `yes` / `sim` → defina a flag `create-issue` e encaminhe-a para todo prompt de sub-agente em B.5.
- qualquer outra coisa → não encaminhe; sub-agentes pulam a criação de issue do Passo 6.

Se `create-issue` já estava no input do batch, pule este prompt e encaminhe a flag para todo sub-agente incondicionalmente.

**B.5: Despachar sub-agentes**

- **Fase sequencial (apenas Foundations, quando greenfield ou Foundation parcial):** despache os sub-agentes de Foundation um de cada vez, aguardando cada um terminar antes de iniciar o próximo, na ordem em que aparecem na Seção 8 do PRD.
- **Fase paralela:** despache todos os sub-agentes restantes em uma única mensagem com múltiplas chamadas da ferramenta Agent, sem limite de concorrência.
- Cada prompt de sub-agente inclui:
  - O ID da feature-alvo e o caminho do PRD
  - Instrução para executar os Passos 1–7 deste SKILL.md para aquela feature
  - A Política de Auto-Aceite abaixo, substituindo a entrevista interativa (Passo 2)
  - Lembrete para salvar `spec.md`, `plan.md`, e `contract.md` conforme o Passo 5, e para aplicar o hard coverage gate do contrato (abortar os três em caso de gap)

Cada sub-agente realiza sua própria Descoberta de Padrões (Passo 1.3) independentemente — sem compartilhamento entre sub-agentes.

**B.6: Coletar e reportar**

Aguarde todos os sub-agentes. Reporte o resultado consolidado:

```
Batch complete: 1/2 features generated successfully
✓ F02 → docs/F02-vitrine-de-eventos/
✗ F05 → failed: <reason>
```

Falhas de sub-agente são isoladas — os outros sub-agentes continuam. Features que falharem podem ser re-executadas individualmente.

### Política de Auto-Aceite

Cada sub-agente pula a entrevista interativa (Passo 2) e aplica estes defaults para as decisões que a entrevista teria levantado:

| Decisão | Default |
|---|---|
| Escopo (Core vs Core+Full, quando ambos os blocos existem) | Apenas Core |
| Decisões técnicas com uma recomendação clara do spec-writer | Aplicar a recomendação |
| Dependência ainda não implementada (aviso do Passo 1.2) | O orquestrador trata em B.3 — o sub-agente nunca recebe uma feature com uma dependência externa não satisfeita; pule o aviso do Passo 1.2 por completo |
| Avisos de Foundation greenfield (Cenários 2/3 do Passo 1.2) | O orquestrador trata em B.2 — o sub-agente pula esses cenários |
| Feature exige nova tecnologia não presente no codebase | Confirmar automaticamente; documentar a nova dependência nas decisions/assumptions da spec |
| Múltiplos padrões conflitantes no codebase | Escolher o mais frequente (ou mais recente em caso de empate); documentar a escolha |
| Referência de feature ambígua | Não pode ocorrer — o orquestrador pede ao usuário para desambiguar em B.1 antes do dispatch |
| Bootstrap de codebase vazio (Passo 1.4) | Recorrer às melhores práticas da indústria para a stack detectada; documentar assumptions explicitamente |
| Especificações parciais do PRD (Passo 2 — capability mencionada mas um detalhe técnico omitido, ex.: "código único do ingresso" sem especificar o alfabeto ou o tamanho do código) | Aplicar um default padrão da indústria para o detalhe faltante; documentá-lo como uma assumption explícita na spec. NÃO bloquear. |
| Descrição vaga demais (a definição da feature deixa muitas decisões em aberto) | Aplicar defaults de boas práticas para cada decisão em aberto e documentá-los como assumptions explícitas na spec; nunca inferir silenciosamente |
| Nenhum padrão de codebase encontrado (codebase não vazio mas a Descoberta de Padrões não retornou nada) | Recorrer às melhores práticas da indústria para a stack detectada; documentar como uma assumption explícita |
| Conjunto de superfícies do contrato ambíguo (o PRD não indica claramente HTTP vs UI vs ambos) | Emitir toda superfície com ao menos um sinal do PRD (Capabilities, Experience, Provides); documentar a escolha nas Assumptions |
| Clarificação de quality gates (Passo 2 — gates detectados) | Incluir automaticamente todo gate detectado sem perguntar; documentar a lista nas Assumptions para que o usuário possa revisar e sobrescrever depois. NÃO bloquear. |
| Clarificação de quality gates (Passo 2 — nenhum gate detectado) | Omitir a seção `## Quality gates` por completo; documentar a ausência nas Assumptions ("nenhum quality gate detectado no projeto; seção omitida"). NÃO bloquear. |
| Criação de issue (Passo 6 — flag `create-issue` ausente) | O orquestrador já resolveu isso em B.4 (perguntou uma vez, propagou para todo sub-agente). O sub-agente trata a ausência aqui como "não criar"; o orquestrador só encaminha `create-issue` quando o usuário optou por isso em B.4. NÃO pergunte; NÃO crie silenciosamente. |
| Criação de issue (Passo 6 — flag `create-issue` presente, encaminhada pelo orquestrador) | Criar a issue conforme o Passo 6 sem perguntar. Em caso de falha do `gh`, registrar em `Soft-fails` (espelhando a regra de modo de falha do Passo 6.5); NÃO bloquear o sucesso do sub-agente. |
| Falha no coverage gate do contrato em Modo Batch | O sub-agente falha a feature (nenhum arquivo salvo). Reportado de volta ao orquestrador como qualquer outra falha (B.6) para que o usuário possa investigar |

Todas as outras regras do spec-writer (conteúdo guiado pelo PRD, aderência aos padrões do codebase, validação de SPEC/PLAN, nomenclatura kebab-case, estrutura de arquivos) se aplicam sem alteração.

**Requisito de documentação:** toda vez que um sub-agente aplica um default de Auto-Aceite para uma decisão que o PRD não respondeu, ele DEVE registrar essa decisão em uma subseção "Assumptions" ou "Decisions" da spec, para que o usuário possa revisar e corrigir depois.

---

## Regras

**Precedência:** Quando uma feature está rodando em Modo Batch, os grupos de regra `(Modo Batch)` sobrepõem qualquer regra conflitante nas listas gerais `Sempre`/`Nunca` — notavelmente, o Modo Batch sobrepõe as regras relacionadas à entrevista ("Preservar o estilo iterativo da entrevista", "Pular perguntas da entrevista...", etc.). Todas as regras não conflitantes ainda se aplicam.

**Sempre:**
- Gerar TRÊS arquivos (spec, plan, contract) em `docs/<feature-id>-<kebab-name>/`
- Validar os três documentos antes de salvar
- Rodar a Descoberta de Padrões no Codebase em duas camadas (baseline + ampla) antes da entrevista
- Ler a feature-alvo do PRD e usar Consumes/Provides/Core Scope/Full Scope/Capabilities/Experience/Error Handling/critérios de aceitação como contexto primário
- Pular perguntas da entrevista cujas respostas já estão no PRD, no codebase, ou em specs anteriores
- Aplicar o mapeamento PRD → SPEC consistentemente em todas as features
- Preservar o estilo iterativo da entrevista: uma pergunta de cada vez, percorrer a árvore de decisão, fornecer uma resposta recomendada
- Construir o Coverage Manifest do contrato a partir dos critérios de aceitação in-scope da Seção 9 do PRD, usando o texto literal do AC como chave da linha
- Filtrar os ACs da Seção 9 do PRD cuja verificação está fora do escopo `Included` do spec.md da feature; descartá-los silenciosamente do manifesto (sem aviso de console, sem geração de itens)
- Construir a seção Prerequisites do contrato como condições prospectivas derivadas da arquitetura da spec e das referências de item, com as **cinco subseções fixas** (Runtime services, Persistent state, Static inputs, Configuration, External dependencies). Formular essas condições para que sejam lidas tanto como entregas para quem constrói a feature (produzi-las junto com o código) quanto como precondições para quem exercita o contrato depois — nunca como gates que bloqueiam o desenvolvimento antes de a feature ser construída
- Construir a seção `## Quality gates` do contrato (quando os gates foram confirmados na clarificação do Passo 2) diretamente entre `## Prerequisites` e `## Coverage Manifest`. Cada entrada é `- **<nome>** — \`<comando>\` — <descrição do que significa passar>`. Manter a seção agnóstica de consumidor: descrever o gate, nunca o executor
- Reutilizar as convenções descobertas do projeto capturadas no Passo 1.3 (seeding de persistent-state, caminho de fixture/static-input, config de teste, mock) ao gerar Prerequisites — um caminho/mecanismo declarado por um contrato anterior ou já presente no codebase é autoritativo; nunca inventar alternativas ad-hoc
- Manter `Persistent state` (entidades, contas, linhas, mensagens, tokens — declaradas declarativamente) estritamente separado de `Static inputs` (arquivos no disco no caminho de fixture do projeto)
- Garantir que todo handle referenciado por qualquer item (nome de conta em `Persistent state`, caminho de arquivo em `Static inputs`) seja declarado na subseção correspondente E toda declaração tenha ao menos um item consumidor em sua cláusula `Used by:` (sem declarações órfãs)
- Aplicar o hard coverage gate do contrato antes de salvar: se algum AC in-scope da Seção 9 do PRD tiver zero itens cobrindo-o, abortar os três arquivos
- Limitar os Prerequisites do contrato pelo fecho de dependências da Seção 8 do PRD desta feature: todo recurso declarado (Persistent state, Static inputs, Configuration, Runtime services, External dependencies) é satisfazível a partir da própria feature ou de uma de suas dependências declaradas. Quando um AC in-scope precisa de infraestrutura que normalmente só uma feature irmã fora do fecho produziria, aplicar o **Preparation Pattern** (declarar um stub/override/flag interno-a-F e exigir que esta feature o entregue como parte do seu próprio escopo) em vez de referenciar o estado real da feature irmã
- Aplicar o Passo 6 (Criação de Issue) de acordo com a lógica documentada de flag/prompt — quando a flag `create-issue` está presente, criar a issue sem perguntar; quando ausente no modo single-feature interativo, perguntar uma vez antes de criar; quando ausente no Modo Batch, tratar a ausência como "não criar" (o orquestrador já resolveu a questão em B.4)
- Detectar issues abertas existentes via `gh issue list --search "[F<ID>] in:title" --state open --json number,url --limit 5` antes de criar uma nova — se existir alguma correspondência, pular a criação e reutilizar a URL da primeira correspondência no output do spec-writer
- Tratar falhas do `gh` durante o Passo 6 como soft-fails — registrar no output `Soft-fails` do spec-writer e continuar; os arquivos de spec já foram salvos no Passo 5 e não devem ser revertidos

**Nunca:**
- Colocar código de verdade na spec (descrever apenas estrutura)
- Colocar decisões de arquitetura no plan
- Incluir estimativas de tempo
- Criar fases de teste no documento plan
- Incluir metadados de ID de Feature/Data/Versão
- Incluir detalhes de implementação nos passos do plan (tipos de dado, colunas, métodos)
- Prosseguir sem um PRD — sempre exigir um e direcionar o usuário para `prd-writer` se ausente
- Reperguntar questões cujas respostas são observáveis no codebase ou já declaradas no PRD
- Restringir a exploração do codebase ao checklist baseline — o baseline é um piso, não um teto
- Salvar a spec ou o plan quando o coverage gate do contrato falhar — os três são salvos juntos ou nenhum
- Emitir uma tabela "Acceptance test mapping" (ou qualquer linha AC ↔ test) em `spec.md`, ou anexar uma coluna "Acceptance criterion covered" a qualquer sub-tabela dentro de Testing Strategy — o Coverage Manifest do `contract.md` é a única fonte de verdade para esse vínculo
- Anotar notas "OUT OF SCOPE for F<ID>" dentro de `spec.md` para ACs cross-feature — o filtro cross-feature é codificado silenciosamente pela ausência desses ACs do Coverage Manifest do `contract.md`, e `spec.md` não deve duplicar esse sinal
- Emitir uma seção `## Service` em `contract.md` sem um consumidor real fora desta feature
- Gerar itens de contrato por classe, por VO, por helper, por arquivo-de-teste — itens descrevem comportamento de fronteira, não unidades internas
- Usar sub-headers de superfície-entidade no contrato (`### POST /auth/register`, `### /login page`) — apenas vocabulário de capability
- Pular a linha `Verification mode:` em qualquer seção do contrato
- Editar `contract.md` manualmente após a geração — a regeneração é total
- Gerar itens cujo comportamento dependa de uma feature FORA do fecho de dependências da Seção 8 do PRD desta feature — seja downstream (uma feature que depende desta) ou irmã (sem aresta em nenhuma direção). Itens cujo comportamento é possuído por outra feature vivem no contrato daquela feature; itens cujo comportamento é desta feature mas cuja configuração de teste precisa de infraestrutura externa usam o Preparation Pattern em vez disso.
- Imprimir um aviso de console quando um AC cross-feature é descartado — o descarte é silencioso por design
- Descrever Prerequisites como snapshots do estado existente — eles são condições prospectivas que devem valer antes que os itens possam ser exercitados
- Mencionar "agente implementador", "avaliador", "agente avaliador", ou qualquer consumidor específico no `contract.md` gerado — o contrato é agnóstico de consumidor
- Usar comentários HTML (`<!-- ... -->`) em qualquer lugar do `contract.md` gerado — eles quebram alguns visualizadores de markdown; usar uma linha itálica de regeneração abaixo do título em vez disso
- Referenciar um handle (conta, sessão, linha, caminho de arquivo) em qualquer `given`/`when` de item sem declará-lo na subseção de Prerequisites correspondente (`Persistent state` ou `Static inputs`)
- Confundir `Persistent state` com `Static inputs` — declarar uma conta ou linha sob `Static inputs`, ou declarar um arquivo sob `Persistent state`
- Escrever entradas de `Persistent state` operacionalmente ("rode esta migration", "execute este seed") em vez de declarativamente ("org-a existe com atributos X")
- Inventar caminhos de fixture em `Static inputs` quando o projeto já tem uma convenção de caminho de fixture descoberta (ou um contrato anterior que declarou uma) — reutilizar a convenção existente
- Divergir de uma convenção do projeto sem documentar uma Assumption explícita explicando o porquê
- Declarar um Prerequisite que exija uma feature FORA do fecho de dependências da Seção 8 do PRD desta feature para ser implementado (ex.: declarar `landing-returning-user` como um usuário real autenticado dentro de `Persistent state` quando esta feature não depende da feature de auth). A correção é o **Preparation Pattern**: substituir o prereq por um stub, override, ou configuration knob interno-a-F que a própria feature entrega como parte do seu próprio escopo, de modo que o contrato seja exercitável quando apenas esta feature + suas dependências declaradas estiverem implementadas
- Confundir "preparação para uma feature irmã" com "dependência de uma feature irmã". Uma feature PODE construir interfaces, hooks, e stubs nos quais outras features depois vão se conectar (preparação) — isso NÃO torna essas outras features suas dependências, e os Prerequisites devem refletir essa fronteira

**Sempre (Modo Batch):**
- Validar a regra de mesma wave antes do dispatch; rejeitar batches cross-wave
- Apresentar um plano consolidado e aguardar confirmação explícita antes de despachar sub-agentes
- Pular features cujo `spec.md`, `plan.md`, E `contract.md` já existam todos, a menos que o usuário peça explicitamente regeneração. Se apenas um ou dois dos três estiverem presentes, tratar a feature como incompleta e regenerar o conjunto completo
- Rodar as Foundation features sequencialmente quando o codebase for greenfield ou Foundation parcial
- Aplicar a Política de Auto-Aceite dentro de cada sub-agente em vez de rodar a entrevista interativa

**Nunca (Modo Batch):**
- Misturar features de waves diferentes no mesmo batch
- Despachar Foundation features em paralelo quando qualquer Foundation ainda estiver não implementada
- Cancelar sub-agentes em execução porque outro sub-agente falhou
- Compartilhar uma única Descoberta de Padrões entre sub-agentes — cada um roda a sua própria

---

## Edge Cases

**Precedência do Modo Batch:** No Modo Batch, qualquer edge case abaixo que instrua o sub-agente a "perguntar ao usuário", "confirmar com o usuário", ou "ir mais fundo na entrevista" é sobreposto pela linha correspondente da Política de Auto-Aceite (seção Modo Batch). Sub-agentes nunca pausam para perguntar; edge cases em nível de orquestrador ("Múltiplos arquivos de PRD", "Referência de feature ambígua", avisos de dependência) são resolvidos uma única vez em B.1–B.3 antes do dispatch.

**Nenhum PRD encontrado:** Pare e instrua o usuário a gerar um primeiro com `prd-writer`. Não rode a skill sem um PRD.

**Feature não encontrada no PRD:** Liste as features disponíveis na Seção 8 do PRD e pergunte ao usuário qual era a pretendida.

**Referência de feature ambígua:** Se o input do usuário corresponder a múltiplas features (ex.: "eventos" corresponde a F02 e F03), liste os candidatos e peça ao usuário para desambiguar.

**Múltiplos arquivos de PRD no projeto:** Pergunte ao usuário qual PRD usar.

**Dependência ainda não implementada:** Avise o usuário (ex.: "F07 depende de F06, que ainda não está implementado. Continuar mesmo assim?") e prossiga apenas se confirmado. A spec ainda pode ser gerada — a ordem de implementação é decisão do usuário.

**Codebase vazio/apenas-scaffolded (primeira feature):** Pule a Descoberta de Padrões e pergunte questões transversais de stack inline no Passo 2. Features subsequentes lerão o codebase em vez disso.

**O PRD não tem blocos Core Scope / Full Scope para a feature:** Pule a pergunta de escopo; assuma escopo completo da feature.

**O PRD só tem Core Scope (sem Full Scope additions):** Assuma escopo = Core; não pergunte.

**Descrição vaga demais:** Se a definição da feature no PRD for incomumente rasa e deixar muitas decisões em aberto, vá mais fundo na entrevista — não assuma defaults silenciosamente.

**Nenhum padrão de codebase encontrado (mas codebase não vazio):** Peça ao usuário para confirmar o uso de melhores práticas da indústria ou fornecer uma referência.

**Feature exige novas tecnologias não presentes no codebase:** Liste as novas dependências, peça ao usuário para confirmar, documente nas decisions.

**Múltiplos padrões conflitantes no codebase:** Apresente ambos, pergunte qual seguir, documente a escolha.

**Sanitizar o nome da feature para kebab-case:** coloque em minúsculas, translitere acentos (`ç` → `c`, `ã`/`á` → `a`, `é`/`ê` → `e`, etc.), substitua espaços por hífens, remova caracteres fora de `[a-z0-9-]` e colapse hífens repetidos. Exemplos: `F01. Autenticação e Controle de Acesso` → `F01-autenticacao-e-controle-de-acesso`; `F03. Gestão de Eventos pelo Organizador` → `F03-gestao-de-eventos-pelo-organizador`.

**Input de batch cross-wave:** Rejeite com uma mensagem apontando para a Seção 8 do PRD e explicando que as waves rodam sequencialmente para que o codebase acumule padrões entre waves. Não divida automaticamente em dois batches — o usuário deve rodar a wave anterior primeiro, implementá-la, e então rodar a próxima.

**Referência de wave desconhecida:** Liste as waves disponíveis na Seção 8 do PRD e peça ao usuário para esclarecer.

**Batch contém uma feature já especificada:** O plano consolidado a sinaliza como "already has spec"; o default é pular. O usuário pode pedir regeneração explicitamente na resposta de confirmação.

**Batch contém uma feature cuja dependência externa não está implementada:** Marque a feature como "dependency missing — will abort" no plano; gere specs para as features restantes e reporte a que foi abortada no resultado final. Dependências satisfeitas por outra feature no mesmo batch não contam como faltando.

**Batch com múltiplas Foundation features em um projeto greenfield:** Foundations rodam sequencialmente na ordem em que aparecem na Seção 8 do PRD. O plano declara isso explicitamente ("Mode: sequential (Foundation detected)"). Features não-Foundation no mesmo batch ainda rodam em paralelo depois que as Foundations terminarem.

**Falha de sub-agente no batch:** Os outros sub-agentes continuam até a conclusão. O relatório final lista sucessos e falhas com motivos. Features que falharem podem ser re-executadas individualmente ou como um batch menor.

**PRD sem a subseção "Execution Waves" (ou "Waves de Execução") no modo batch:** Referências a wave (`wave N`) exigem essa subseção para se expandirem em features. Rejeite com: "Referências a wave exigem uma subseção 'Execution Waves' na Seção 8 do PRD. Este PRD não tem uma. Use IDs de feature diretamente ou atualize o PRD." Não tente sintetizar waves.

**Usuário recusa o plano consolidado (responde "no" em B.4):** Aborte limpo. Nenhum sub-agente despachado, nenhum arquivo criado, nenhum estado parcial deixado para trás. O usuário reinvoca a skill com input ajustado.
