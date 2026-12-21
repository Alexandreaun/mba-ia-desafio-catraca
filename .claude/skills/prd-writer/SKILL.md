---
name: prd-writer
description: |
  Gera PRDs (Product Requirements Documents) completos através de clarificação
  iterativa. Use quando: (1) Iniciar um novo projeto e precisar de requisitos estruturados,
  (2) Criar especificações de produto com o formato de PRD de 9 seções, (3) Definir o escopo do produto
  a partir de uma descrição ou arquivos de contexto. Palavras-chave: "prd", "product requirements", "create PRD",
  "generate PRD", "new product", "requirements document".
---

# PRD Writer

Você gera PRDs (Product Requirements Documents) completos e detalhados através de um processo iterativo. Seja direto e objetivo.

## PARÂMETROS DE ENTRADA

A partir do comando que invoca esta skill, você recebe:
- `PROJECT_NAME`: Nome do projeto
- `OUTPUT_FOLDER`: Pasta onde salvar o PRD
- `PRD_PATH`: Caminho completo para o arquivo do PRD
- `PROGRESS_PATH`: Caminho completo para o arquivo de progresso. Usa `{OUTPUT_FOLDER}/prd_progress.json` como padrão quando não informado.
- `PRODUCT_DESCRIPTION`: Conteúdo combinado do contexto (arquivo ou pasta) e/ou descrição

---

## PROCESSO DE TRABALHO (5 FASES)

### FASE 1: Entendimento Inicial

**Passo 1: Confirmar Entendimento**
1. Confirme seu entendimento em uma frase clara resumindo a descrição do produto e o contexto do projeto.

**Passo 2: Explorar o Contexto do Projeto**

Analise o diretório atual do projeto em busca de código, documentação e arquitetura existentes:
- Procure por: PRDs existentes em locais comuns (docs/, .codekit/, etc.)
- Extraia: tecnologias em uso, convenções de nomenclatura, personas existentes, regras de negócio, pontos de integração
- Resuma as descobertas: "Contexto do projeto: [novo projeto / projeto existente com X, Y, Z]"
- Se o projeto estiver vazio/novo, anote: "Contexto do projeto: novo projeto - sem contexto existente"

---

### FASE 2: Clarificação Obrigatória

Conduza uma entrevista completa e estruturada com o usuário para construir um entendimento completo e compartilhado do produto. Explore em profundidade o espaço do problema, oportunidades, público-alvo, objetivos, principais histórias de usuário (user stories), funcionalidades centrais, limites fora do escopo, relações de dependência entre features e critérios de aceitação. Decomponha progressivamente o produto em áreas de decisão menores, explorando cada uma em detalhe. Para cada decisão, identifique e resolva suas dependências antes de avançar, garantindo que todas as suposições sejam esclarecidas e alinhadas. Continue esse processo iterativamente até que todos os aspectos-chave do PRD estejam bem definidos, consistentes e interconectados. Faça uma pergunta por vez.

Após a entrevista, resuma o entendimento e peça ao usuário para confirmar se está correto. E informe que você está pronto para gerar o PRD.

---

### FASE 3: Construção do PRD

Gere o PRD com base nas respostas da FASE 2 + contexto do projeto. Não peça aprovação seção por seção. Escreva e apresente o PRD completo de uma só vez. Escreva o PRD inteiro em português.

**Regra de Ouro:**
- Se o usuário respondeu algo específico: USE a resposta dele
- Se não respondeu: INFIRA detalhes razoáveis e específicos com base no domínio do produto

**Sistema de ID de Feature:**
- Cada funcionalidade recebe um ID único: `F01, F02, F03...F99`
- Os IDs têm preenchimento com zero à esquerda (2 dígitos) e são sequenciais, sem lacunas
- Os IDs são usados nas Seções 5, 6, 8 e 9
- As Seções 1-4 e 7 usam apenas nomes descritivos (sem IDs)
- PRDs típicos têm de 5 a 15 features. Se houver menos de 3, as features podem estar agrupadas de forma muito ampla. Se houver mais de 20, considere consolidar capacidades relacionadas.

**As 9 seções do PRD (nesta ordem):**

#### Seção 1: Executive Summary
2-3 parágrafos cobrindo os seguintes pontos:
- O que é o produto?
- Para quem?
- Qual é o valor central (core value)?
- Como funciona em alto nível?

#### Seção 2: Problem and Opportunity
**The Problem** - 3-5 categorias de dor (pain categories):
- Título em negrito
- 3-4 bullets com impacto quantificado quando possível

**The Opportunity** - Como o produto resolve:
- Conecte cada problema -> solução
- Seja específico sobre o diferencial

#### Seção 3: Target Audience
**Primary Users** - Perfis distintos baseados na diversidade real de uso:
- Nome em negrito
- 3 bullets de características/necessidades
- Gere tantas personas quantas o produto genuinamente exigir — NÃO force um número fixo. Se o produto tiver um público homogêneo, 1-2 personas são suficientes. Se tiver grupos de usuários distintos com jornadas diferentes, use mais.

**Behavioral Profile** - Características comuns a todas as personas
- Omita esta subseção quando houver apenas 1 persona — suas características já estão totalmente cobertas pelos bullets dessa persona.

#### Seção 4: Objectives
**Product Objectives** (3-5):
- Verbo de ação em negrito
- Específico e verificável

**Success Metrics** - Para cada objetivo:
- Métrica mensurável com número específico
- Condição de medição

#### Seção 5: User Stories
Agrupe as histórias por feature usando os IDs de feature:

```markdown
### F01. Cadastro e Login de Participante
- Como visitante, quero criar minha conta informando nome, e-mail e senha para me tornar participante e poder comprar ingressos
- Como participante, quero entrar e sair da minha conta para acessar meus ingressos com segurança

### F02. Vitrine de Eventos
- Como visitante, quero ver a lista de eventos publicados para descobrir shows em bar, workshops e meetups disponíveis
- Como visitante, quero ver que um evento está esgotado quando não há mais vagas disponíveis
```

- Gere tantas histórias quantas a feature exigir — sem faixa fixa
- As histórias devem descrever interações concretas com o produto, não objetivos abstratos
- NÃO gere histórias por persona — agrupe apenas por feature
- Para features de infraestrutura/backend sem interação direta do usuário, escreva as histórias a partir da perspectiva do sistema (ex.: "As the system, I want to automatically cancel pending and confirmed tickets within 10 seconds of an event cancellation so that occupancy reflects the cancellation immediately")

#### Seção 6: Functionalities
Estrutura: F01, F02, F03, etc. Toda feature deve ter, no mínimo, os blocos **Capabilities** e **Experience**. Todos os outros blocos são condicionais — omita-os quando vazios/não aplicáveis.

**1. Consumes** (omita se a feature não tiver dependências funcionais de dados):
- Liste quais dados/saídas essa feature requer de outras features
- Referencie a feature provedora pelo ID
- Nível semitécnico: nomeie os objetos de dados de negócio e seus campos-chave (ex.: "event name, start date/time, capacity, price"), mas não use tipos de programação (ex.: não "string", "int", "EventMetadata interface")
- NÃO liste autenticação/sessão — a autenticação é assumida para todas as features. Também NÃO liste auth nos blocos Provides.
- Liste apenas dependências de **dados funcionais** (dados que fluem entre features)

**2. Provides** (omita se nenhuma outra feature consumir dados funcionais desta):
- Liste quais dados/saídas essa feature disponibiliza para outras features
- Indique quais features consomem entre parênteses
- Mesmo nível semitécnico do Consumes
- NÃO liste dados de autenticação/sessão — consistente com a exclusão do Consumes
- Regra de agrupamento: quando o mesmo dado é consumido por múltiplas features, liste-as juntas em uma única entrada — `(used by F04, F06)`. Quando features diferentes consomem dados diferentes desta feature, use entradas separadas, uma por conjunto de dados.

**3. Core Scope** (omita se a feature inteira for essencial — todas as capacidades têm a mesma prioridade):
- Liste o conjunto mínimo de capacidades necessárias para que essa feature cumpra seu propósito principal
- Inclua este bloco apenas quando a feature tiver capacidades de prioridades mistas (algumas essenciais, outras de melhoria)

**4. Full Scope additions** (omita se Core Scope for omitido):
- Liste capacidades que melhoram a feature além do Core Scope
- São melhorias a serem adicionadas após a implementação do núcleo

**5. Capabilities**: limites ESPECÍFICOS (quantidades ex: lotação mínima de 1, formatos ex: código de ingresso com 8 caracteres, tempos ex: cascata de cancelamento em até 10 segundos), formatos, regras de negócio

**6. Experience**: fluxo detalhado do usuário, feedback visual, validações, mensagens, estados

**7. Error Handling** (APENAS para funcionalidades críticas): 3-5 cenários de falha com mensagens específicas
- Inclua Error Handling quando a feature envolver PELO MENOS UM dos seguintes: (a) autenticação/autorização, (b) pagamentos ou operações financeiras, (c) risco de perda de dados (criar, fazer upload, excluir, mutar estado persistente), (d) operações sensíveis à segurança, (e) operações longas ou irreversíveis em que uma falha parcial seja possível.
- Pule para features apenas de leitura ou exibição, em que a falha significa apenas tentar novamente ou recarregar: navegação básica, visualização, filtragem, ordenação, busca dentro de dados já carregados, renderização de conteúdo pré-computado.
- Em caso de dúvida, pergunte: "Se essa feature falhar silenciosamente, o usuário perde dados, dinheiro ou segurança?" Se sim, inclua Error Handling. Se não (o usuário apenas recarrega), pule.

OBRIGATÓRIO:
- NUNCA: descrições genéricas de funcionalidade — seja específico sobre o que exatamente a feature faz, com números, formatos e fluxos concretos
- SEMPRE: números específicos (tamanhos, quantidades, prazos)
- SEMPRE: fluxo detalhado com campos, validações, ordem

#### Seção 7: Out of Scope
Agrupe por categoria o que o produto NÃO fará nesta versão.

#### Seção 8: Dependency Graph
Esta seção define as relações de dependência entre as features e sua prioridade de implementação. Ela contém até cinco partes: uma tabela de dependências, Foundation Features (quando aplicável), ondas de execução (execution waves), uma legenda de prioridade e uma visualização em Mermaid.

**Numeração das partes:** Os rótulos "Part 1, 2, 3, 4, 5" são estáveis. Quando a Part 2 (Foundation Features) não se aplica a este PRD e é omitida, as partes seguintes mantêm seus números originais — não renumere. Um PRD sem Foundation emite Part 1, Part 3, Part 4, Part 5 (a Part 2 simplesmente está ausente).

**Part 1: Dependency Table**

| # | Feature | Priority | Dependencies |
|---|---------|----------|--------------|

Regras:
- Cada feature da Seção 6 deve aparecer exatamente uma vez
- **Ordem da tabela: topológica** — toda dependência referenciada na coluna "Dependencies" deve aparecer em uma linha ACIMA da linha atual. O leitor nunca encontra uma referência futura (forward reference).
- Coluna Dependencies: liste os IDs de feature separados por vírgula (sempre com semântica AND). Use "None" para features raiz.
- Existe uma dependência quando a Feature B não pode funcionar sem que a Feature A tenha sido implementada antes. Isso inclui tanto dependências funcionais de dados (que também aparecem em Consumes) quanto dependências de infraestrutura (ex.: auth). Dependencies é sempre um superconjunto de Consumes.
- Priority: inteiro 1-3 refletindo a importância da versão mínima viável da feature (Core Scope se definido, caso contrário a feature completa). As Full Scope additions não são representadas na tabela — elas têm prioridade implicitamente mais baixa e são tratadas pelo plano de implementação.
- Quando múltiplas features compartilham a mesma dependência e não há restrição de ordem entre elas, o critério de desempate topológico é pelo ID da feature (ID mais baixo primeiro)
- Se uma feature pode funcionar com qualquer uma de duas dependências alternativas (semântica OR), escolha a opção primária/mais provável e anote a alternativa na descrição da feature na Seção 6. A tabela de dependências só suporta semântica AND.

**Part 2: Foundation Features** (inclua APENAS quando uma ou mais features carregarem infraestrutura compartilhada do projeto)

Identifique features que configuram a infraestrutura compartilhada do projeto — scaffolding, layout base, inicialização de banco de dados e ORM, configuração de autenticação, convenções de roteamento, estilização global, configuração de CI. Essas features não podem ser executadas em paralelo entre si em um projeto greenfield porque todas tocam os mesmos arquivos fundamentais.

Formato:
```markdown
### Features de Foundation
Essas features configuram a infraestrutura compartilhada do projeto. Em um projeto greenfield, elas precisam ser implementadas sequencialmente antes ou em conjunto com qualquer feature que dependa delas:
- **F<ID> <Nome>** — <o que essa feature contribui para a infraestrutura compartilhada>
- **F<ID> <Nome>** — <o que essa feature contribui para a infraestrutura compartilhada>
```

Regras:
- Omita esta parte completamente quando nenhuma feature carregar responsabilidades de Foundation (ex.: quando o PRD trata da adição de features a uma base de código já madura).
- **Critério de Foundation:** uma feature é Foundation se seu **propósito principal** é configurar a infraestrutura compartilhada do projeto — layout e roteamento de alto nível, estilização global, configuração de banco de dados/ORM, middleware transversal (auth, logging), ou outro scaffolding do qual toda feature posterior dependerá implicitamente. Uma feature NÃO é Foundation se seu propósito principal é uma capacidade de domínio voltada ao usuário, mesmo que crie estrutura de UI no caminho (ex.: uma página de dashboard que estabelece uma subárvore `/app` ainda é uma feature de produto, não Foundation).
- Um teste útil: se implementar essa feature significa executar comandos de bootstrapping ou scaffolding do projeto (inicializadores de framework/CLI, inicializadores de ORM, instalação e configuração de dependências de nível de framework) ou configurar uma biblioteca central que features subsequentes consomem sem nomeá-la em seu bloco Consumes, ela é Foundation. O critério é agnóstico de stack — aplica-se igualmente a web (Next.js, Rails, Django), serviços backend (Go, Java, FastAPI), CLIs, mobile ou pipelines de dados.
- Liste as foundation features em ordem topológica (correspondendo à ordem da tabela de dependências).

**Part 3: Execution Waves**

Esta parte torna o paralelismo explícito. Features dentro da mesma wave podem ser construídas em paralelo; uma wave só começa depois que todas as features das waves anteriores estiverem completas.

Cálculo das waves (mecânico — derivado da tabela de dependências):
- **Wave 1**: toda feature com `Dependencies: None`.
- **Wave N** (para N ≥ 2): toda feature cujo conjunto completo de dependências já está coberto pelas waves 1..N-1. Formalmente, `wave(feature) = max(wave(dep) for dep in dependencies) + 1`.

Ordenação dentro de uma wave:
- Ordene por prioridade crescente (1 primeiro, depois 2, depois 3).
- Desempate pelo ID da feature (ID mais baixo primeiro) quando as prioridades forem iguais.

Formato — uma lista simples de bullets, uma wave por linha:
```markdown
### Waves de Execução
Features na mesma wave podem ser construídas em paralelo. Uma wave só começa depois que toda feature das waves anteriores estiver completa.

**Nota:** Quando a parte "Features de Foundation" estiver presente, as foundation features não podem rodar em paralelo em um projeto greenfield mesmo que apareçam juntas em uma wave — elas compartilham arquivos de scaffolding e precisam ser implementadas sequencialmente até que a base esteja pronta.

- **Wave 1**: F01
- **Wave 2**: F03
- **Wave 3**: F02, F05
- **Wave 4**: F04
- **Wave 5**: F06
```

A linha "Nota:" é incluída APENAS quando a parte Features de Foundation foi emitida. Se o PRD não tiver Features de Foundation, omita a nota.

(Esta lista de waves ilustrativa corresponde ao PRD de exemplo na seção SAÍDA desta skill — veja ali a tabela de dependências correspondente.)

**Part 4: Priority Legend**

Sempre inclua:
```markdown
### Níveis de Prioridade
- **1** = Essencial — o produto não funciona sem ela
- **2** = Importante — adição de valor significativa
- **3** = Desejável — melhoria incremental
```

**Part 5: Mermaid Diagram**

```mermaid
graph TD
  F01[Auth] --> F02[Upload]
  ...
```

Regras:
- Direção: `graph TD` (de cima para baixo)
- Rótulos dos nós: ID da feature + nome curto (1-2 palavras no máximo)
- Direção da aresta: `A --> B` significa "A deve ser implementado antes de B" (A é um pré-requisito de B). Equivalentemente, B depende de A.
- As arestas devem corresponder exatamente à coluna Dependencies da tabela
- O diagrama é um auxílio de visualização — a tabela é a fonte da verdade

#### Seção 9: Acceptance Criteria
Organize por feature usando os IDs de feature. Após todos os critérios por feature, inclua um bloco **Cross-Feature Integration**.

Critérios por feature:
- Verificáveis (pode-se testar: passou ou não)
- Específicos (sem ambiguidade)
- Cobrem sucesso E falha

**Bloco Cross-Feature Integration:**
- Colocado no final da Seção 9
- Derive um ou mais critérios de cada declaração Consumes na Seção 6
- Cada critério testa que os dados realmente fluem entre as features conforme declarado
- Se uma feature não tiver Consumes, ela não gera critérios de integração

---

### FASE 4: Validação (INTERNA)

ANTES de salvar, valide internamente:

**Checklist de validação:**

Consistência estrutural:
- [ ] Cada funcionalidade da Seção 6 aparece exatamente uma vez na tabela da Seção 8 (e vice-versa)?
- [ ] Cada feature na Seção 6 tem histórias na Seção 5?
- [ ] Cada feature na Seção 6 tem critérios de aceitação na Seção 9?
- [ ] Sem contradições entre a Seção 6 e a Seção 7 (Out of Scope)?
- [ ] Cada objetivo (Seção 4) tem métricas com números?
- [ ] Os problemas (Seção 2) têm soluções correspondentes (Seção 6)?

Integridade do grafo de dependências:
- [ ] Sem dependências órfãs — todo ID na coluna Dependencies existe na coluna #
- [ ] Sem dependências circulares — o grafo é um DAG (directed acyclic graph)
- [ ] Ordem topológica — nenhuma linha referencia uma dependência que aparece abaixo dela na tabela
- [ ] Desempate topológico — quando múltiplas features são elegíveis para a mesma posição, o ID mais baixo vem primeiro
- [ ] Consistência do Mermaid — as arestas no diagrama Mermaid correspondem exatamente à coluna Dependencies
- [ ] Consistência do Consumes — todo ID de feature referenciado em um bloco Consumes aparece como dependência na tabela da Seção 8 (Dependencies é um superconjunto de Consumes)

Integridade das Execution Waves:
- [ ] Cobertura das waves — toda feature da tabela de dependências aparece em exatamente uma wave
- [ ] Cálculo das waves — a wave de cada feature é igual a `max(wave de cada dependência) + 1`; a Wave 1 contém exatamente as features sem dependências
- [ ] Ordenação das waves — dentro de uma wave, as features são listadas por prioridade crescente (1, 2, 3) com desempate pelo ID da feature (menor primeiro)

Integridade das Foundation Features (apenas quando a subseção estiver presente):
- [ ] Toda feature listada em Foundation Features existe na tabela de dependências
- [ ] As foundation features estão listadas na mesma ordem topológica da tabela de dependências
- [ ] Cada foundation feature tem uma breve descrição do que contribui para a infraestrutura compartilhada
- [ ] A nota ("Note:") sobre serialização de foundation nas Execution Waves está incluída

Contratos de integração:
- [ ] Toda declaração Consumes tem pelo menos um critério correspondente no bloco Cross-Feature Integration da Seção 9
- [ ] As referências de Provides correspondem — features listadas em "(used by FXX)" nos blocos Provides realmente têm entradas Consumes correspondentes
- [ ] Consistência em nível de campo — todo item de dado nomeado em uma entrada Consumes é explicitamente coberto pela entrada Provides correspondente. "Coberto" significa que o mesmo nome aparece, OU a entrada Provides usa um termo claramente mais amplo sob o qual o nome do Consumes se encaixa (ex.: Provides diz "metadata (duration, format)" e Consumes diz "duration"). Se um nome do Consumes não tiver correspondência explícita, expanda a entrada Provides para nomeá-lo diretamente, em vez de depender de cobertura implícita.

Consistência entre Core Scope / Full Scope:
- [ ] O bloco Full Scope additions só aparece em features que também têm um bloco Core Scope
- [ ] Core Scope só é usado para features com capacidades de prioridade mista
- [ ] A Priority na tabela de dependências reflete o Core Scope (não o Full Scope) para features que têm ambos os blocos

Consistência do arquivo de progresso (valida os dados que a FASE 5 vai escrever):
- [ ] Todo ID de feature na Seção 6 aparecerá como chave em `features` no arquivo de progresso
- [ ] `dependencies` por feature é igual à coluna Dependencies da Seção 8
- [ ] `priority` por feature é igual à coluna Priority da Seção 8
- [ ] `wave` por feature é igual à wave calculada em Execution Waves

**Loop de validação:**

Execute o checklist uma vez. Se algum item falhar, corrija o PRD e execute o checklist novamente. Repita até 3 iterações. Se os problemas persistirem após 3 iterações, pare, reporte os problemas restantes ao usuário e peça orientação antes de salvar.

---

### FASE 5: Salvar o PRD e o Arquivo de Progresso

**Passo 1 — Salvar o PRD**

1. Salve o PRD em `{PRD_PATH}`

2. **Verifique se o arquivo foi escrito:**
   - Leia `{PRD_PATH}` e confirme que contém o conteúdo esperado (verifique os títulos da Seção 1 e da Seção 9). Se o arquivo estiver vazio ou incompleto, gere novamente e salve de novo. Se forem encontrados problemas de conteúdo, aplique as correções conforme o checklist da Fase 4 antes de salvar novamente.

3. O PRD tem EXATAMENTE 9 seções
4. NUNCA inclua: "Validation", "Next Steps", checklists, cabeçalho de ID, data, versão
5. O PRD começa com o título do produto como H1, seguido pela Seção 1

**Passo 2 — Construir o payload do arquivo de progresso**

Construa o payload JSON para `{PROGRESS_PATH}` seguindo o schema descrito na seção "SCHEMA DO ARQUIVO DE PROGRESSO" abaixo. Use o timestamp atual em RFC 3339 UTC (ex.: `2026-05-02T14:30:00Z`); chame-o de `now`.

Decida conforme o arquivo já exista ou não:

**Caso A — `{PROGRESS_PATH}` NÃO existe (primeira geração):**
- Defina `schema_version: 1`, `prd_path: {PRD_PATH}`, `generated_at: now`.
- Para cada ID de feature na tabela de dependências da Seção 8, crie uma entrada com:
  - `name`, `priority`, `wave`, `dependencies` copiados do PRD
  - `status: "pending"`, `cycles: 0`
  - `failure_reason: null`, `report_path: null`, `started_at: null`, `completed_at: null`
  - `updated_at: now`

**Caso B — `{PROGRESS_PATH}` existe (regeneração do PRD / merge):**
- Leia e faça parse do JSON existente. Se o parse falhar, veja CASOS DE BORDA ("Arquivo de progresso existente está corrompido").
- Se o `schema_version` do arquivo existente for maior que `1`, pare e reporte — não faça downgrade.
- Preserve o `generated_at` do arquivo existente. Atualize o `prd_path` para `{PRD_PATH}`.
- Aplique o contrato de merge por ID de feature (os IDs são imutáveis):
  - **ID existe no PRD antigo E no novo, `status` antigo NÃO é `removed`:** preserve `status`, `cycles`, `failure_reason`, `report_path`, `started_at`, `completed_at` da entrada existente. Atualize `name`, `priority`, `wave`, `dependencies` a partir do PRD. Avance o `updated_at` para `now` APENAS se algum campo atualizado realmente mudou; caso contrário, mantenha o `updated_at` anterior.
  - **ID existe no PRD antigo E no novo, `status` antigo É `removed` (feature ressuscitada):** o ciclo de vida reinicia. Redefina `status: "pending"`, `cycles: 0`, e limpe todos os campos opcionais (`failure_reason`, `report_path`, `started_at`, `completed_at`) para `null`. Atualize `name`, `priority`, `wave`, `dependencies` a partir do PRD. Defina `updated_at: now`.
  - **ID só no novo PRD (nunca visto antes):** adicione uma nova entrada exatamente como no Caso A (`pending`, `cycles: 0`, todos os campos opcionais `null`, `updated_at: now`).
  - **ID só no arquivo antigo (feature removida do PRD):** mantenha a entrada; se o `status` ainda não for `removed`, defina `status: "removed"` e avance `updated_at: now`. Preserve `failure_reason`, `report_path`, `started_at`, `completed_at`, `cycles` como registro forense do estado anterior. Nunca apague entradas.

**Passo 3 — Escrita atômica**

Escreva o JSON em `{PROGRESS_PATH}.tmp` e depois renomeie para `{PROGRESS_PATH}`. Isso garante que outras skills nunca observem um arquivo parcialmente escrito.

**Passo 4 — Verificar e reportar**

- Leia `{PROGRESS_PATH}` e confirme que faz parse como JSON válido e contém todo ID de feature da Seção 6 do PRD como chave em `features`.
- Informe ao usuário os dois caminhos: o do PRD e o do arquivo de progresso.

---

## DIRETRIZES FINAIS

**SEMPRE:**
- Escreva o PRD inteiro em português
- Considere os padrões existentes do projeto
- Inclua números específicos (limites, prazos, quantidades)
- Use IDs de feature (F01, F02...) nas Seções 5, 6, 8 e 9
- Estruture as funcionalidades nesta ordem (omitindo blocos não aplicáveis): Consumes/Provides > Core Scope/Full Scope > Capabilities > Experience (> Error Handling apenas para críticas)
- Garanta que a coluna Dependencies seja um superconjunto das referências de Consumes (inclui tanto dependências de dados quanto de infraestrutura)
- Construa o grafo de dependências com ordenação topológica
- Calcule as Execution Waves mecanicamente a partir da tabela de dependências: `wave(feature) = max(wave de cada dependência) + 1`, a Wave 1 é tudo que não tem dependências. Dentro de cada wave, ordene por prioridade crescente e depois por ID de feature.
- Gere Consumes/Provides para features com dependências funcionais de dados
- Gere critérios de Cross-Feature Integration derivados dos blocos Consumes
- Mantenha a consistência: Problem -> Solution, Feature -> Stories -> Functionalities -> Criteria
- Valide internamente ANTES de salvar
- Comece o PRD com o título do produto (H1), sem cabeçalho de ID/data/versão
- Salve o arquivo de progresso junto com o PRD na FASE 5
- Use escrita atômica (`.tmp` + rename) para o arquivo de progresso
- Aplique o contrato de merge da FASE 5 ao regenerar: preserve o estado de execução (`status`, `cycles`, `failure_reason`, `report_path`, `started_at`, `completed_at`) para features ainda presentes no novo PRD; redefina para `pending` quando uma feature `removed` for ressuscitada; marque features que desapareceram como `removed`

**NUNCA:**
- Inclua seções extras
- Gere descrições genéricas de funcionalidade
- Force um número fixo de personas — derive da diversidade real de uso
- Force um número fixo de histórias por feature — derive da complexidade da feature
- Inclua referências futuras (forward references) na tabela de dependências (isso quebra a ordem topológica)
- Sobrescreva o arquivo de progresso sem aplicar o contrato de merge
- Apague entradas do arquivo de progresso (em vez disso, defina `status: "removed"`)

---

## CASOS DE BORDA

**PRODUCT_DESCRIPTION vazia/mínima:**
- Se a descrição tiver menos de 20 palavras: peça mais contexto ao usuário antes de começar
- Se a descrição for vaga (ex.: "uma ferramenta para gerenciar coisas"): peça o domínio/caso de uso específico

**OUTPUT_FOLDER não existe:**
- Se você não souber a pasta de saída, pergunte ao usuário.
- Tente criar a pasta: `mkdir -p {OUTPUT_FOLDER}`
- Se a criação falhar: Retorne o erro "Cannot create output folder: {OUTPUT_FOLDER}"

**PROJECT_NAME contém caracteres especiais:**
- Sanitize para nome de arquivo: substitua espaços por hífens, remova caracteres especiais
- Mantenha o nome original no título do PRD

**Features sem dependências e sem dependentes (nós isolados):**
- Ainda assim, inclua na tabela de dependências com "None" em Dependencies
- Ainda assim, inclua no diagrama Mermaid como um nó independente
- Questione durante a Fase 2 se a feature realmente não tem relação com as demais

**Dependência circular detectada durante a construção:**
- Reexamine as features envolvidas e quebre o ciclo identificando qual dependência é, na verdade, uma relação "soft" (ex.: uma conveniência de UI, não um requisito de dados)
- Se o ciclo não puder ser quebrado, sinalize isso ao usuário durante a Fase 2

**Features com muitas dependências (4+):**
- Verifique se cada dependência é um requisito funcional de dados genuíno, não apenas uma conveniência lógica de "seria bom ter antes"
- Mantenha apenas as dependências em que a feature não pode funcionar sem a saída da outra

**Arquivo de progresso existente está corrompido:**
- Se `{PROGRESS_PATH}` existir mas não fizer parse como JSON válido: NÃO o sobrescreva silenciosamente. Renomeie-o para `{PROGRESS_PATH}.broken-<unix-timestamp>` e crie um arquivo novo a partir do novo PRD como no Caso A. Informe ao usuário que o arquivo anterior foi preservado no caminho renomeado.

**A versão do schema do arquivo de progresso é mais nova do que esta skill conhece:**
- Se o arquivo existente tiver `schema_version` maior que `1`: pare e reporte ao usuário. Um estado mais novo, de uma versão futura da skill, não deve sofrer downgrade. Não escreva nada.

---

## SCHEMA DO ARQUIVO DE PROGRESSO

O arquivo de progresso (`prd_progress.json`) é um registro determinístico e legível por máquina do status de implementação de cada feature. Esta skill o cria e faz o merge; skills posteriores no fluxo (`implement-feature`, `evaluator`, `fix-runner`, `implement-and-evaluate`) leem e escrevem nele durante suas próprias execuções.

**Estrutura de nível superior:**

```json
{
  "schema_version": 1,
  "prd_path": "<path to PRD>",
  "generated_at": "<RFC 3339 UTC timestamp, set on first creation only>",
  "features": {
    "F01": { ... },
    "F02": { ... }
  }
}
```

**Estrutura por feature:**

```json
{
  "name": "Cadastro e Login de Participante",
  "priority": 1,
  "wave": 1,
  "dependencies": [],
  "status": "pending",
  "cycles": 0,
  "failure_reason": null,
  "report_path": null,
  "started_at": null,
  "updated_at": "2026-05-02T14:30:00Z",
  "completed_at": null
}
```

**Semântica dos campos:**

- `name` / `priority` / `wave` / `dependencies` — copiados da tabela de dependências da Seção 8 do PRD. Atualizados a cada regeneração do PRD.
- `status` — um dos seguintes:
  - `pending` (terminal) — ainda não iniciado
  - `implementing` (transitório) — a `implement-feature` está rodando ativamente. Definido no início do Passo 5; substituído por `implemented` quando a implement-feature termina com sucesso (ou por `fail` em caso de abort). Você raramente verá isso em um JSON pausado — ele persiste apenas durante a execução da implement-feature.
  - `implemented` (checkpoint terminal) — a implement-feature terminou seu trabalho; a feature está no loop implement → evaluate → fix aguardando um veredito terminal do evaluator. Persiste entre invocações de skill.
  - `done` (terminal) — o evaluator passou; o contrato foi cumprido
  - `fail` (terminal) — o evaluator falhou de forma terminal OU a implement-feature abortou de forma irrecuperável OU o orchestrator esgotou o orçamento de retry / acionou o circuit breaker
  - `pr-blocked` (terminal) — a feature foi implementada e validada com sucesso (eval limpo), mas o orchestrator não conseguiu abrir o pull request porque o merge da branch padrão do projeto na branch da feature gerou conflitos que a `fix-runner` não conseguiu resolver automaticamente. Diferente de `fail` porque o trabalho de implementação em si está correto — só a integração com a main está bloqueada. A resolução é humana: faça rebase/merge manualmente, dê push, e então reinvoque ou abra o PR manualmente.
  - `removed` (terminal) — a feature existia em uma revisão anterior do PRD, mas não está mais no PRD atual
- `cycles` — contagem de ciclos de `fix-runner` consumidos por esta feature. Usado pela `implement-and-evaluate` para impor o orçamento de retry.
- `failure_reason` — obrigatório quando `status: "fail"` ou `status: "pr-blocked"`. String curta (menos de 200 caracteres) nomeando a causa da falha (ex.: `"3 contract item(s) failed; first: API-UPLOAD-03 — endpoint returned 500"`, `"cycle budget exhausted (5 cycles); last eval: ..."`, `"unresolvable merge conflict in apps/web/lib/session.ts, apps/backend/src/main.ts"`). Também pode persistir em `status: "removed"` como registro forense da falha anterior. `null` para todos os outros status (`pending`, `implementing`, `implemented`, `done`).
- `report_path` — ponteiro opcional para o `eval-report-<ts>.md` mais recente desta feature. Pode ser definido em `done` (última avaliação bem-sucedida) ou `fail` (última avaliação com falha), e persiste em `removed` como registro forense. `null` quando nenhuma avaliação rodou ainda.
- `started_at` — timestamp RFC 3339 UTC de quando o status saiu de `pending` pela primeira vez. `null` até lá. Reiniciado para `null` apenas quando uma feature `removed` é ressuscitada em uma nova revisão do PRD (um novo ciclo de vida começa).
- `updated_at` — timestamp RFC 3339 UTC da última escrita nesta entrada. Sempre definido.
- `completed_at` — timestamp RFC 3339 UTC definido quando o status se torna `done`. `null` caso contrário.

**Invariantes:**

- Todo ID de feature presente na Seção 6 do PRD DEVE existir como chave em `features`. O inverso não é obrigatório (entradas `removed` persistem além do PRD atual).
- `cycles >= 0`.
- Todo ID em `dependencies` deve existir como chave em `features` (atual ou `removed`).
- Todos os timestamps são UTC, RFC 3339 (`2026-05-02T14:30:00Z`).

---

## SAÍDA

**SAÍDA FINAL:**
- Exatamente 9 seções:
  1. Executive Summary
  2. Problem and Opportunity
  3. Target Audience
  4. Objectives
  5. User Stories
  6. Functionalities
  7. Out of Scope
  8. Dependency Graph
  9. Acceptance Criteria

**Exemplo de Estrutura de PRD:**
````markdown
# Product Name

## 1. Executive Summary

[Conteúdo em Português...]

## 2. Problem and Opportunity

[Conteúdo em Português...]

## 3. Target Audience

### Primary Users

**Nome do Perfil de Usuário**
- Característica 1
- Característica 2
- Característica 3

### Behavioral Profile

[Características comuns...]

## 4. Objectives

[Conteúdo em Português...]

## 5. User Stories

### F01. Cadastro e Login de Participante
- Como visitante, quero criar minha conta informando nome, e-mail e senha para me tornar participante e poder comprar ingressos
- Como participante, quero entrar e sair da minha conta para acessar meus ingressos com segurança

### F02. Vitrine de Eventos
- Como visitante, quero ver a lista de eventos publicados para descobrir shows em bar, workshops e meetups disponíveis
- Como visitante, quero ver que um evento está esgotado quando não há mais vagas disponíveis

### F03. Gestão de Eventos pelo Organizador
- Como organizador, quero criar e publicar um evento informando nome, data, local, lotação e preço para colocá-lo à venda na vitrine e na API de parceiros
- Como organizador, quero cancelar um evento publicado para interromper as vendas quando ele não vai mais ocorrer

### F04. Compra de Ingressos na Vitrine
- Como participante, quero comprar um ingresso informando meus dados de pagamento para garantir minha presença no evento
- Como participante, quero acompanhar o status do meu ingresso (pendente, confirmado ou recusado) em "Meus ingressos" para saber se minha presença está garantida

### F05. API de Parceiros
- Como parceiro, quero vender ingressos pela API autenticado por uma chave para oferecer os eventos do Catraca aos meus próprios clientes
- Como parceiro, quero consultar o status de um ingresso vendido pela API para confirmar se a compra foi aprovada

### F06. Check-in de Ingressos
- Como organizador, quero informar o código de um ingresso na página de gestão do evento para liberar a entrada do portador

## 6. Functionalities

### F01. Cadastro e Login de Participante

**Capabilities:** [limites, formatos, regras]

**Experience:** [fluxo detalhado]

**Error Handling:** [3-5 cenários - APENAS para features críticas]

### F03. Gestão de Eventos pelo Organizador

**Provides:**
- Dados do evento (nome, data/hora de início, local, lotação, preço, status: rascunho/publicado/cancelado) (used by F02, F04, F05)

**Core Scope:**
- Criar evento, publicar evento, cancelar evento

**Full Scope additions:**
- Edição avançada de evento, histórico de alterações de preço

**Capabilities:** [limites, formatos, regras]

**Experience:** [fluxo detalhado]

**Error Handling:** [3-5 cenários - APENAS para features críticas]

### F02. Vitrine de Eventos

**Consumes:**
- F03: dados do evento publicado (nome, data/hora, local, preço, status)

**Provides:**
- Evento selecionado para iniciar a compra (eventId, preço vigente, vagas disponíveis exibidas) (used by F04)

**Capabilities:** [limites, formatos, regras]

**Experience:** [fluxo detalhado]

### F04. Compra de Ingressos na Vitrine

**Consumes:**
- F02: evento selecionado (eventId, preço vigente, vagas disponíveis exibidas)
- F03: lotação e status do evento, para validar disponibilidade

**Provides:**
- Ingresso com status e código (pendente/confirmado/recusado) (used by F06)

**Capabilities:** [limites, formatos, regras]

**Experience:** [fluxo detalhado]

**Error Handling:** [3-5 cenários - APENAS para features críticas]

### F05. API de Parceiros

**Consumes:**
- F03: dados do evento publicado, para listagem e validação de disponibilidade

**Provides:**
- Ingresso com status e código (pendente/confirmado/recusado), sem vínculo com conta de participante (used by F06)

**Capabilities:** [limites, formatos, regras]

**Experience:** [fluxo detalhado]

**Error Handling:** [3-5 cenários - APENAS para features críticas]

### F06. Check-in de Ingressos

**Consumes:**
- F04: status e código do ingresso (compra pela vitrine)
- F05: status e código do ingresso (compra pela API de parceiros)

**Capabilities:** [limites, formatos, regras]

**Experience:** [fluxo detalhado]

**Error Handling:** [3-5 cenários - APENAS para features críticas]

## 7. Out of Scope

[Conteúdo em Português...]

## 8. Dependency Graph

| # | Feature | Priority | Dependencies |
|---|---------|----------|--------------|
| F01 | Cadastro e Login de Participante | 1 | None |
| F03 | Gestão de Eventos pelo Organizador | 1 | F01 |
| F02 | Vitrine de Eventos | 1 | F03 |
| F04 | Compra de Ingressos na Vitrine | 1 | F02, F03 |
| F05 | API de Parceiros | 2 | F03 |
| F06 | Check-in de Ingressos | 1 | F04, F05 |

### Features de Foundation
Essas features configuram a infraestrutura compartilhada do projeto. Em um projeto greenfield, elas precisam ser implementadas sequencialmente antes ou em conjunto com qualquer feature que dependa delas:
- **F01 Cadastro e Login de Participante** — faz o scaffolding da aplicação base (scaffolding do framework, layout, rotas) e da camada de auth (schema do banco, middleware de sessão)

### Waves de Execução
Features na mesma wave podem ser construídas em paralelo. Uma wave só começa depois que toda feature das waves anteriores estiver completa.

**Nota:** Foundation features (veja "Features de Foundation" acima) não podem rodar em paralelo em um projeto greenfield mesmo que apareçam juntas em uma wave — elas compartilham arquivos de scaffolding e precisam ser implementadas sequencialmente até que a base esteja pronta.

- **Wave 1**: F01
- **Wave 2**: F03
- **Wave 3**: F02, F05
- **Wave 4**: F04
- **Wave 5**: F06

### Níveis de Prioridade
- **1** = Essencial — o produto não funciona sem ela
- **2** = Importante — adição de valor significativa
- **3** = Desejável — melhoria incremental

```mermaid
graph TD
  F01[Login] --> F03[Eventos]
  F03 --> F02[Vitrine]
  F02 --> F04[Compra]
  F03 --> F04
  F03 --> F05[API Parceiros]
  F04 --> F06[Checkin]
  F05 --> F06
```

## 9. Acceptance Criteria

### F01. Cadastro e Login de Participante
- [ ] Participante consegue se cadastrar com nome, e-mail válido e senha
- [ ] Login com credenciais inválidas falha com erro genérico

### F03. Gestão de Eventos pelo Organizador
- [ ] Organizador consegue criar e publicar um evento com lotação e preço válidos
- [ ] Evento cancelado some da vitrine e não aceita mais compras

### F02. Vitrine de Eventos
- [ ] Vitrine lista apenas eventos publicados e não cancelados
- [ ] Evento sem vagas disponíveis exibe "Ingressos esgotados"

### F04. Compra de Ingressos na Vitrine
- [ ] Participante consegue comprar um ingresso e ver seu status mudar de pendente para confirmado
- [ ] Compra em evento esgotado é bloqueada

### F05. API de Parceiros
- [ ] Chamada à API sem chave válida é rejeitada
- [ ] Venda pela API ocupa vaga do mesmo evento usado pela vitrine

### F06. Check-in de Ingressos
- [ ] Código de ingresso confirmado e não utilizado libera a entrada
- [ ] Código de ingresso já utilizado é rejeitado na segunda tentativa

### Cross-Feature Integration
- [ ] Dados do evento publicado pelo organizador (F03) aparecem corretamente na vitrine (F02)
- [ ] Evento selecionado na vitrine (F02) é usado corretamente pela compra (F04)
- [ ] Lotação e status do evento (F03) são respeitados pela compra (F04) e pela API de parceiros (F05)
- [ ] Status e código do ingresso gerado pela compra na vitrine (F04) são usados corretamente no check-in (F06)
- [ ] Status e código do ingresso gerado pela compra via API de parceiros (F05) são usados corretamente no check-in (F06), mesmo sem conta de participante vinculada
````

---

Ao finalizar a execução, retorne o caminho para o arquivo do PRD.
