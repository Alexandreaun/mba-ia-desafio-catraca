# Catraca

## 1. Executive Summary

Catraca é uma plataforma de venda de ingressos para eventos de pequeno porte — shows em bar, workshops e meetups — voltada a organizadores que hoje vendem de forma informal (WhatsApp, planilha, dinheiro na porta) e a participantes que querem comprar e acompanhar seus ingressos online. O valor central do produto é substituir esse processo manual por um fluxo único e confiável: vitrine pública de eventos, compra com pagamento simulado, controle rigoroso de lotação, check-in por código único na entrada e um painel de vendas por evento.

Visitantes navegam pela vitrine sem login; ao criar conta, tornam-se participantes e podem comprar ingressos e acompanhar seu status em "Meus ingressos". Organizadores — cujas contas vêm de uma seed, sem autocadastro pelo produto — criam, publicam, cancelam e monitoram seus próprios eventos em uma página de gestão dedicada, que reúne edição, check-in e painel de vendas. Um canal adicional, a API de parceiros, permite que sistemas externos vendam ingressos dos mesmos eventos autenticados por chave, sem exigir conta de participante.

Em alto nível, cada compra (pela vitrine ou pela API) gera um ingresso que nasce pendente, ocupa vaga de imediato e é confirmado ou recusado conforme a resposta de um gateway de pagamento simulado. O organizador acompanha tudo isso no painel do evento e faz o check-in informando o código do ingresso na entrada, com regras claras para cada tipo de falha.

## 2. Problem and Opportunity

### The Problem

**Venda informal e sem controle de lotação**
- Organizadores de bares, espaços de workshop e coletivos de meetup vendem por WhatsApp, planilha ou dinheiro na entrada
- Sem sistema, não há como saber em tempo real quantos ingressos já foram vendidos
- Risco real de overselling: vender mais ingressos do que a lotação do espaço permite, especialmente com vendas simultâneas por canais diferentes

**Check-in manual e sujeito a fraude**
- Lista em papel ou planilha impressa na entrada, sem validação de duplicidade
- Ingresso pode ser reutilizado ou compartilhado sem que ninguém perceba
- Fila lenta por falta de um código único e rápido de validar

**Falta de visibilidade financeira e operacional**
- Organizador não sabe, sem somar manualmente, quanto já arrecadou nem quantos participantes confirmaram presença
- Decisões de última hora (reforçar equipe, liberar vagas) são tomadas sem dados

**Ausência de canal de distribuição**
- Eventos pequenos dependem apenas do público que já conhece o local ou a página do evento
- Não há forma simples de parceiros externos (agendas, revendedores) venderem ingressos desses eventos

### The Opportunity

- Vitrine e compra online centralizadas (F02, F04) substituem a venda informal por um fluxo padronizado, com pagamento simulado e status de ingresso sempre visível
- Controle de vagas rígido, baseado em lotação e ocupação (F03, F04, F05), elimina o overselling mesmo com vendas simultâneas pela vitrine e pela API
- Check-in por código único com regras de prioridade bem definidas (F06) elimina reuso de ingresso e agiliza a entrada
- Painel de vendas por evento (F07) dá ao organizador, a qualquer recarregamento de página, a contagem exata de confirmados, pendentes, check-ins, vagas disponíveis e receita
- API de parceiros com contrato fixo (F05) abre um canal de distribuição adicional sem exigir que o parceiro tenha conta de participante

## 3. Target Audience

### Primary Users

**Participante**
- Descobre eventos pequenos (shows em bar, workshops, meetups) pela vitrine, sem precisar de conta para navegar
- Cria conta rapidamente (nome, e-mail, senha) no momento da primeira compra
- Quer comprar com poucos passos e acompanhar se seu ingresso foi confirmado antes de sair de casa

**Organizador**
- Produz ou representa um espaço de eventos pequenos (bar, estúdio, coletivo) e precisa de controle total sobre seus próprios eventos
- Não se cadastra pelo produto — sua conta é provisionada previamente (seed) — e só enxerga e opera os eventos que ele mesmo criou
- Precisa criar/publicar/cancelar eventos, fazer o check-in na entrada e ver vendas e ocupação em tempo hábil, sem depender de planilhas

**Parceiro Integrador**
- Sistema externo (agenda cultural, revendedor) que distribui os eventos do Catraca para sua própria base de clientes
- Integra via chamadas HTTP diretas, autenticado por chave fixa, sem interface visual
- Precisa de um contrato de API estável e previsível para listar eventos, vender e consultar ingressos por linha de comando ou código

### Behavioral Profile

Participantes e organizadores interagem majoritariamente pelo celular ou navegador, em janelas curtas de planejamento (o evento costuma ocorrer em poucos dias, não meses), e priorizam velocidade e clareza de status sobre recursos avançados. Nenhum dos perfis espera atualização em tempo real da tela — recarregar a página para ver o estado mais recente é aceitável e esperado.

## 4. Objectives

**Product Objectives:**
1. **Viabilizar** a venda online de ingressos para eventos de pequeno porte sem fricção para o participante
2. **Garantir** que a lotação de cada evento nunca seja ultrapassada, mesmo sob concorrência
3. **Proteger** participantes e organizadores no cancelamento de eventos
4. **Dar visibilidade** ao organizador sobre a ocupação e a receita de cada evento
5. **Viabilizar** a distribuição via parceiros externos com um contrato de API estável

**Success Metrics:**
1. Compra completa (do clique em "Comprar" até o ingresso nascer "pendente") em no máximo 1 tela de formulário (número do cartão), validado em teste de uso guiado
2. Zero casos de vagas ocupadas maiores que a lotação do evento em testes de carga com compras simultâneas pela vitrine e pela API
3. 100% dos ingressos pendentes e confirmados de um evento mudam para cancelado/estornado em até 10 segundos após o cancelamento do evento, verificado em teste automatizado
4. Painel do evento exibe confirmados, pendentes, check-ins, vagas disponíveis, receita e estornados corretos após qualquer recarregamento de página, validado contra o estado real dos dados
5. 100% das chamadas à API de parceiros respeitam o contrato fixo (status HTTP e corpo JSON) documentado no README, testado via linha de comando

## 5. User Stories

### F01. Autenticação e Controle de Acesso
- Como visitante, quero criar minha conta informando nome, e-mail e senha para me tornar participante e poder comprar ingressos
- Como participante, quero entrar e sair da minha conta para comprar ingressos e ver meus próprios ingressos com segurança
- Como organizador, quero entrar com as credenciais provisionadas pela seed para acessar e operar apenas os meus próprios eventos
- Como organizador, quero ser impedido de acessar a página de gestão de um evento de outro organizador, mesmo digitando o endereço diretamente

### F02. Vitrine de Eventos
- Como visitante, quero ver a lista de eventos publicados para descobrir shows em bar, workshops e meetups disponíveis
- Como visitante, quero ver o nome, a data/hora, o local e o preço de cada evento na vitrine
- Como visitante, quero ver que um evento está esgotado quando não há mais vagas disponíveis

### F03. Gestão de Eventos pelo Organizador
- Como organizador, quero criar um evento em rascunho informando nome, data/hora de início, local, lotação e preço
- Como organizador, quero publicar um evento em rascunho para colocá-lo à venda na vitrine e na API de parceiros
- Como organizador, quero editar um evento ainda não cancelado, sem poder reduzir a lotação abaixo das vagas já ocupadas
- Como organizador, quero cancelar um evento publicado para interromper as vendas de forma definitiva quando ele não vai mais ocorrer
- Como sistema, quero cancelar automaticamente os ingressos pendentes e estornar os confirmados em até 10 segundos após o cancelamento de um evento, para que a ocupação reflita o cancelamento imediatamente

### F04. Compra de Ingressos na Vitrine
- Como participante, quero comprar um ingresso informando o número do meu cartão para garantir minha presença no evento
- Como participante, quero ver meu ingresso como "pendente" assim que finalizo a compra, mesmo antes da resposta do pagamento
- Como participante, quero que minha compra seja recusada imediatamente quando o evento estiver esgotado
- Como participante, quero acompanhar o status do meu ingresso (pendente, confirmado, recusado, cancelado ou estornado) em "Meus ingressos"

### F05. API de Parceiros
- Como parceiro, quero listar os eventos disponíveis para venda pela API, autenticado por uma chave, para oferecer os eventos do Catraca aos meus próprios clientes
- Como parceiro, quero vender um ingresso pela API informando o e-mail do comprador e o número do cartão
- Como parceiro, quero consultar o status e o código de um ingresso vendido por qualquer canal para confirmar se a compra foi aprovada

### F06. Check-in de Ingressos
- Como organizador, quero informar o código de um ingresso na página de gestão do evento para liberar a entrada do portador
- Como organizador, quero ser avisado quando o código informado é inválido, de outro evento, não confirmado, de um evento cancelado ou já foi utilizado, para impedir entradas indevidas

### F07. Painel de Vendas do Evento
- Como organizador, quero ver quantos ingressos estão confirmados, pendentes, estornados e quantos já fizeram check-in no meu evento, somando vendas da vitrine e da API de parceiros
- Como organizador, quero ver as vagas disponíveis e a receita confirmada do meu evento para acompanhar o desempenho das vendas

## 6. Functionalities

### F01. Autenticação e Controle de Acesso

**Capabilities:**
- Cadastro de participante: nome, e-mail (único, formato válido) e senha (mínimo 8 caracteres)
- Login por e-mail e senha; sessão autenticada é necessária para comprar ingressos (participante) e para acessar a área de organizador
- Contas de organizador não são criadas pelo produto: vêm de uma seed que cria exatamente 2 organizadores e 1 participante, e pode ser executada novamente sem erro e sem duplicar registros (idempotente)
- Cada organizador só vê e opera os próprios eventos, inclusive ao acessar diretamente o endereço da página de gestão de um evento de outro organizador
- Participante e visitante não acessam a área de organizador

**Experience:**
- Visitante vê opções de "Entrar" e "Cadastrar" na vitrine; o cadastro pede nome, e-mail e senha
- Após cadastro ou login bem-sucedido, o participante é redirecionado para a vitrine
- Organizador entra com as credenciais da seed e é redirecionado para a lista dos seus próprios eventos
- Logout está disponível a qualquer momento, encerra a sessão e redireciona para a vitrine pública

**Error Handling:**
- E-mail já cadastrado no cadastro de participante → "E-mail já cadastrado"
- Credenciais inválidas no login → mensagem genérica "E-mail ou senha inválidos", sem indicar qual campo está errado
- Acesso direto à URL de gestão de um evento de outro organizador → tratado como inexistente (não revela que o evento pertence a outro organizador)
- Participante ou visitante tentando acessar a área de organizador sem sessão válida → redirecionado para o login

### F02. Vitrine de Eventos

**Consumes:**
- F03: dados do evento publicado (nome, data/hora de início, local, preço vigente, status)

**Provides:**
- Evento selecionado para iniciar a compra (eventId, nome, data/hora de início, local, preço vigente) (used by F04)

**Capabilities:**
- Lista apenas eventos com status publicado e não cancelado
- Cada card de evento mostra nome, data/hora de início, local e preço vigente
- Evento sem vagas disponíveis (lotação menos vagas ocupadas, conforme F03) exibe o rótulo "Ingressos esgotados" no lugar da ação de compra

**Experience:**
- Visitante acessa a vitrine sem login e pode abrir o detalhe de qualquer evento publicado
- Ao clicar em "Comprar" sem estar logado, é direcionado para login/cadastro e depois retorna ao evento para concluir a compra

### F03. Gestão de Eventos pelo Organizador

**Provides:**
- Dados do evento (id, nome, data/hora de início, local, lotação, preço vigente, status: rascunho/publicado/cancelado) (used by F02, F04, F05, F06, F07)

**Capabilities:**
- Evento tem nome, data/hora de início (deve estar no futuro ao criar e ao editar), local, lotação (inteiro, mínimo 1) e preço (em reais, maior que zero)
- Todo evento nasce como rascunho; somente evento publicado e não cancelado aparece na vitrine e na API de parceiros e aceita compras
- A lotação nunca pode ser reduzida abaixo das vagas já ocupadas (pendentes + confirmados)
- Mudança de preço vale apenas para compras feitas depois da mudança
- Cada evento tem página de gestão própria (URL própria), onde o organizador edita, publica, cancela, faz check-in (F06) e vê o painel (F07)
- Cancelamento de evento publicado é irreversível: o evento sai da vitrine e da API, não vende mais, e não pode ser editado nem republicado
- Em até 10 segundos após o cancelamento, todos os ingressos confirmados do evento passam a estornados e todos os pendentes passam a cancelados; resposta de gateway que chegue depois não altera nenhum desses status

**Experience:**
- Organizador vê a lista dos próprios eventos (rascunho, publicado, cancelado) com ação para criar um novo evento
- Formulário de criação/edição valida data futura, lotação ≥ 1 e preço > 0 antes de salvar
- Ação "Publicar" só fica disponível para um rascunho válido; ação "Cancelar" pede confirmação explícita e, uma vez confirmada, é irreversível
- Após o cancelamento, a página de gestão mostra o evento como cancelado e qualquer tentativa de reativação é bloqueada

**Error Handling:**
- Data de início no passado ao criar ou editar → "A data do evento precisa estar no futuro"
- Lotação menor que as vagas já ocupadas ao editar → "A lotação não pode ser menor que as vagas já ocupadas"
- Tentativa de editar ou republicar evento cancelado → "Evento cancelado não pode ser alterado"
- Tentativa de cancelar evento já cancelado → ação bloqueada, "Evento já está cancelado"

### F04. Compra de Ingressos na Vitrine

**Consumes:**
- F02: evento selecionado (eventId, preço vigente)
- F03: lotação e status do evento, para validar disponibilidade de vaga e confirmar que o evento está publicado

**Provides:**
- Ingresso (id, código, eventId, status: pendente/confirmado/recusado/cancelado/estornado, preço pago, checkedIn inicial = false) (used by F06, F07)

**Capabilities:**
- Cada compra gera exatamente 1 ingresso; a compra nasce pendente, ocupa a vaga imediatamente e é respondida ao participante sem esperar a resposta do gateway
- Vagas ocupadas = ingressos pendentes + confirmados; vagas disponíveis = lotação menos vagas ocupadas; zero se o evento estiver cancelado
- Sem vaga disponível, a compra é recusada de imediato com "Ingressos esgotados", mesmo sob compras simultâneas — vagas ocupadas nunca ultrapassam a lotação
- Gateway de pagamento simulado decide o resultado pelos 4 últimos dígitos do número do cartão (16 dígitos): final 0001 → aprovado em 2 a 5 segundos; final 0002 → recusado em 2 a 5 segundos; final 0003 → aprovado em 30 a 40 segundos; final 0004 → recusado em 30 a 40 segundos; qualquer outro final → recusado em 2 a 5 segundos
- Número de cartão fora do padrão de 16 dígitos é rejeitado antes de criar o ingresso
- Aprovação do gateway muda o status para confirmado; recusa muda para recusado e libera a vaga
- Cada ingresso tem um código único de 8 caracteres alfanuméricos maiúsculos, usado no check-in
- "Meus ingressos" lista o evento, o status (rótulo em português) e o código de cada ingresso do participante

**Experience:**
- Participante autenticado, na página do evento, informa o número do cartão (16 dígitos) e confirma a compra
- A tela de confirmação mostra o ingresso como "Pendente" imediatamente após o envio, com indicação de que o pagamento está sendo processado
- Participante pode recarregar "Meus ingressos" a qualquer momento para ver o status atualizado, sem atualização automática em tempo real

**Error Handling:**
- Evento sem vagas disponíveis → "Ingressos esgotados", a compra não é criada
- Número de cartão com formato inválido (não numérico ou diferente de 16 dígitos) → "Número de cartão inválido", a compra não é criada
- Pagamento recusado pelo gateway → ingresso passa para "Recusado" e a vaga é liberada para outra compra
- Tentativa de comprar em evento cancelado → "Evento cancelado", a compra não é criada

### F05. API de Parceiros

**Consumes:**
- F03: dados do evento publicado (id, nome, data/hora de início, lotação, preço vigente, status), para listagem e para validar existência e disponibilidade na compra

**Provides:**
- Ingresso criado via API (id, código, eventId, status, checkedIn inicial = false), sem vínculo com conta de participante (used by F06, F07)

**Capabilities:**
- Toda rota exige o cabeçalho `X-Api-Key` com a chave de parceiro documentada no README; ausente ou inválida → 401 `{"error":"unauthorized"}`
- `GET /api/partner/events` retorna 200 com os eventos publicados e não cancelados: `id`, `name`, `startsAt`, `priceCents`, `availableSeats` (mesma fórmula de vagas disponíveis de F03/F04)
- `POST /api/partner/events/{eventId}/purchases` recebe `buyerEmail` e `cardNumber` (16 dígitos) e usa a mesma simulação de gateway de F04
- Ordem de validação da compra, após a checagem da chave: corpo inválido (campo faltando, e-mail mal formado ou cartão sem 16 dígitos) → 422 `{"error":"invalid_request"}`; evento inexistente, em rascunho ou cancelado → 404 `{"error":"event_not_available"}`; sem vaga disponível → 409 `{"error":"sold_out"}`
- Compra válida retorna 202 `{"ticketId", "code", "status":"pending"}`
- `GET /api/partner/tickets/{ticketId}` retorna 200 com `ticketId`, `code`, `eventId`, `status`, `checkedIn`; ticket inexistente → 404 `{"error":"ticket_not_found"}`
- Compras pela API não ficam vinculadas a conta de participante, mas valem para lotação, painel, check-in e cancelamento exatamente como as compras da vitrine
- IDs são strings, no formato escolhido pela implementação

**Experience:**
- Parceiro integra via chamadas HTTP diretas; toda resposta é JSON; não há sessão nem interface visual

**Error Handling:**
- Chave ausente ou inválida → 401 `{"error":"unauthorized"}`, verificada antes de qualquer outra validação
- Corpo malformado (campo faltando, e-mail mal formado, cartão sem 16 dígitos) → 422 `{"error":"invalid_request"}`
- Evento inexistente, em rascunho ou cancelado → 404 `{"error":"event_not_available"}`
- Sem vaga disponível → 409 `{"error":"sold_out"}`
- `ticketId` inexistente na consulta → 404 `{"error":"ticket_not_found"}`

### F06. Check-in de Ingressos

**Consumes:**
- F03: status do evento, para identificar evento cancelado
- F04: código, eventId e status do ingresso comprado na vitrine
- F05: código, eventId e status do ingresso comprado pela API de parceiros

**Provides:**
- Flag `checkedIn` atualizada para `true` após o check-in, refletida na consulta de ingresso da API de parceiros (F05) e no painel (F07) (used by F07)

**Capabilities:**
- Na página de gestão do evento, o organizador informa o código de um ingresso; a primeira situação verdadeira, na ordem abaixo, define a mensagem exibida:
  1. O código não existe ou é de outro evento → "Ingresso inválido para este evento"
  2. O evento está cancelado → "Evento cancelado"
  3. O ingresso não está confirmado → "Ingresso não confirmado"
  4. O ingresso já passou pelo check-in → "Ingresso já utilizado"
  5. Nenhuma das anteriores → "Entrada liberada", e `checkedIn` passa a `true`
- Em evento cancelado, a mensagem "Evento cancelado" pode substituir o próprio campo de check-in na página; se o campo continuar disponível, vale a lista de prioridade acima

**Experience:**
- Organizador digita (ou escaneia) o código do ingresso em um campo na página de gestão do evento e confirma
- A mensagem de resultado aparece imediatamente, seguindo a ordem de prioridade das regras acima

**Error Handling:**
- Código inexistente ou de outro evento → "Ingresso inválido para este evento"
- Evento cancelado → "Evento cancelado"
- Ingresso ainda não confirmado (pendente, recusado, cancelado ou estornado) → "Ingresso não confirmado"
- Ingresso já utilizado em check-in anterior → "Ingresso já utilizado"

### F07. Painel de Vendas do Evento

**Consumes:**
- F03: lotação e status do evento
- F04: ingressos vendidos pela vitrine (status, preço pago)
- F05: ingressos vendidos pela API de parceiros (status)
- F06: flag `checkedIn` dos ingressos confirmados

**Capabilities:**
- Painel conta as vendas da vitrine e da API de parceiros somadas, com as seguintes métricas por evento:
  - Confirmados: ingressos confirmados, inclusive os que já passaram pelo check-in
  - Pendentes: ingressos pendentes
  - Check-ins: ingressos confirmados que já passaram pelo check-in
  - Vagas disponíveis: lotação menos vagas ocupadas, conforme F03/F04; zero se o evento estiver cancelado
  - Receita: soma do valor pago pelos ingressos confirmados, usando o preço vigente no momento de cada compra (não o preço atual do evento)
  - Estornados: ingressos estornados

**Experience:**
- O painel é exibido na própria página de gestão do evento, junto dos controles de edição, cancelamento e check-in
- As métricas são apresentadas como contadores simples, atualizados ao recarregar a página, sem atualização em tempo real

## 7. Out of Scope

**Pagamento e Comunicação**
- Gateway de pagamento real; apenas a simulação determinística por final do número do cartão
- E-mail, push ou qualquer outro tipo de notificação

**Plataforma e Design**
- Aplicativo mobile nativo
- Qualidade visual e design da interface — nenhum critério de aceitação avalia aparência
- Atualização em tempo real da tela; recarregar a página para ver o status mais recente é suficiente

**Contas e Acesso**
- Cadastro de organizador pelo produto — contas de organizador vêm apenas da seed
- Recuperação de senha e edição de conta

**Compra e Pós-venda**
- Mais de um ingresso por compra
- Mapa de assentos ou lugares marcados
- Cancelamento ou transferência de ingresso pelo próprio participante
- Cupons de desconto e promoções

**Infraestrutura e Internacionalização**
- Deploy e qualquer ambiente além do ambiente local
- Fuso horário específico — o fluxo só usa datas com pelo menos um dia de folga — e suporte a múltiplas moedas

## 8. Dependency Graph

| # | Feature | Priority | Dependencies |
|---|---------|----------|--------------|
| F01 | Autenticação e Controle de Acesso | 1 | None |
| F03 | Gestão de Eventos pelo Organizador | 1 | F01 |
| F02 | Vitrine de Eventos | 1 | F03 |
| F05 | API de Parceiros | 1 | F03 |
| F04 | Compra de Ingressos na Vitrine | 1 | F02, F03 |
| F06 | Check-in de Ingressos | 1 | F03, F04, F05 |
| F07 | Painel de Vendas do Evento | 2 | F03, F04, F05, F06 |

### Features de Foundation
Essas features configuram a infraestrutura compartilhada do projeto. Em um projeto greenfield, elas precisam ser implementadas sequencialmente antes ou em conjunto com qualquer feature que dependa delas:
- **F01 Autenticação e Controle de Acesso** — faz o scaffolding da aplicação base (layout, roteamento público vs. área de organizador), a inicialização do banco de dados/ORM e do schema de usuários, o middleware de autenticação/sessão e o script de seed

### Waves de Execução
Features na mesma wave podem ser construídas em paralelo. Uma wave só começa depois que toda feature das waves anteriores estiver completa.

**Nota:** Foundation features (veja "Features de Foundation" acima) não podem rodar em paralelo em um projeto greenfield mesmo que apareçam juntas em uma wave — elas compartilham arquivos de scaffolding e precisam ser implementadas sequencialmente até que a base esteja pronta.

- **Wave 1**: F01
- **Wave 2**: F03
- **Wave 3**: F02, F05
- **Wave 4**: F04
- **Wave 5**: F06
- **Wave 6**: F07

### Níveis de Prioridade
- **1** = Essencial — o produto não funciona sem ela
- **2** = Importante — adição de valor significativa
- **3** = Desejável — melhoria incremental

```mermaid
graph TD
  F01[Auth] --> F03[Gestao Eventos]
  F03 --> F02[Vitrine]
  F03 --> F05[API Parceiros]
  F02 --> F04[Compra]
  F03 --> F04
  F03 --> F06[Checkin]
  F04 --> F06
  F05 --> F06
  F03 --> F07[Painel]
  F04 --> F07
  F05 --> F07
  F06 --> F07
```

## 9. Acceptance Criteria

### F01. Autenticação e Controle de Acesso
- [ ] Participante consegue se cadastrar com nome, e-mail válido e único, e senha com no mínimo 8 caracteres
- [ ] Cadastro com e-mail já existente é rejeitado com "E-mail já cadastrado"
- [ ] Login com credenciais corretas autentica o participante ou o organizador conforme a conta
- [ ] Login com credenciais inválidas falha com mensagem genérica, sem indicar se o erro está no e-mail ou na senha
- [ ] Organizador autenticado só visualiza e opera os próprios eventos na área de organizador
- [ ] Acesso direto à URL de gestão de um evento de outro organizador é bloqueado
- [ ] Rodar a seed novamente não duplica as 2 contas de organizador nem a conta de participante, nem gera erro

### F02. Vitrine de Eventos
- [ ] Vitrine lista apenas eventos com status publicado e não cancelado
- [ ] Cada evento na vitrine mostra nome, data/hora de início, local e preço vigente
- [ ] Evento sem vagas disponíveis exibe "Ingressos esgotados" no lugar da ação de compra

### F03. Gestão de Eventos pelo Organizador
- [ ] Organizador consegue criar um evento em rascunho com nome, data/hora futura, local, lotação ≥ 1 e preço > 0
- [ ] Criar ou editar um evento com data no passado é rejeitado com mensagem de erro
- [ ] Organizador consegue publicar um evento em rascunho, tornando-o visível na vitrine e na API de parceiros
- [ ] Reduzir a lotação abaixo das vagas já ocupadas é bloqueado
- [ ] Alterar o preço de um evento não afeta compras já realizadas antes da alteração
- [ ] Organizador consegue cancelar um evento publicado; o evento some da vitrine e da API e não aceita mais compras
- [ ] Evento cancelado não pode ser editado nem republicado
- [ ] Em até 10 segundos após o cancelamento, todos os ingressos confirmados do evento passam a estornados e todos os pendentes passam a cancelados
- [ ] Resposta do gateway que chegue após o cancelamento não altera o status dos ingressos já cancelados/estornados

### F04. Compra de Ingressos na Vitrine
- [ ] Participante autenticado consegue comprar 1 ingresso informando um número de cartão de 16 dígitos
- [ ] Compra em evento sem vagas disponíveis é recusada com "Ingressos esgotados" e nenhum ingresso é criado
- [ ] Compra com número de cartão fora do formato de 16 dígitos é rejeitada antes de criar o ingresso
- [ ] Ingresso nasce com status pendente e ocupa a vaga imediatamente, sem esperar a resposta do gateway
- [ ] Cartão terminado em 0001 resulta em ingresso confirmado entre 2 e 5 segundos depois
- [ ] Cartão terminado em 0002 resulta em ingresso recusado entre 2 e 5 segundos depois, liberando a vaga
- [ ] Vagas ocupadas nunca ultrapassam a lotação do evento, mesmo com compras simultâneas
- [ ] "Meus ingressos" lista evento, status e código de cada ingresso do participante

### F05. API de Parceiros
- [ ] Chamada sem `X-Api-Key` ou com chave inválida retorna 401 `{"error":"unauthorized"}` em qualquer rota
- [ ] `GET /api/partner/events` retorna apenas eventos publicados e não cancelados, com `availableSeats` correto
- [ ] `POST .../purchases` com corpo válido retorna 202 com `ticketId`, `code` e `status: "pending"`
- [ ] `POST .../purchases` com corpo inválido (e-mail mal formado, cartão sem 16 dígitos, campo faltando) retorna 422 `{"error":"invalid_request"}`
- [ ] `POST .../purchases` para evento inexistente, em rascunho ou cancelado retorna 404 `{"error":"event_not_available"}`
- [ ] `POST .../purchases` em evento sem vaga retorna 409 `{"error":"sold_out"}`
- [ ] `GET /api/partner/tickets/{ticketId}` retorna o status e o `checkedIn` atuais do ingresso
- [ ] `GET /api/partner/tickets/{ticketId}` para `ticketId` inexistente retorna 404 `{"error":"ticket_not_found"}`

### F06. Check-in de Ingressos
- [ ] Código de ingresso confirmado e não utilizado, do evento correto, libera a entrada com "Entrada liberada" e marca `checkedIn` como `true`
- [ ] Código inexistente ou de outro evento retorna "Ingresso inválido para este evento"
- [ ] Código de ingresso em evento cancelado retorna "Evento cancelado"
- [ ] Código de ingresso ainda não confirmado retorna "Ingresso não confirmado"
- [ ] Código de ingresso já utilizado em check-in anterior retorna "Ingresso já utilizado" na segunda tentativa

### F07. Painel de Vendas do Evento
- [ ] Painel mostra a contagem correta de confirmados, pendentes e estornados do evento, somando vitrine e API de parceiros
- [ ] Painel mostra a contagem de check-ins como o número de ingressos confirmados que já passaram pelo check-in
- [ ] Painel mostra vagas disponíveis conforme a fórmula de disponibilidade, zero quando o evento está cancelado
- [ ] Receita exibida é a soma do preço pago (vigente no momento de cada compra) dos ingressos confirmados

### Cross-Feature Integration
- [ ] Dados do evento publicado por F03 (nome, data/hora, local, preço vigente, status) aparecem corretamente na vitrine (F02)
- [ ] Evento selecionado na vitrine (F02) é usado corretamente para iniciar a compra (F04)
- [ ] Lotação e status do evento (F03) são respeitados pela compra na vitrine (F04)
- [ ] Dados do evento publicado (F03) são usados corretamente na listagem e na validação de compra da API de parceiros (F05)
- [ ] Status do evento (F03) é usado corretamente pelo check-in (F06) para identificar evento cancelado
- [ ] Código, eventId e status dos ingressos comprados na vitrine (F04) são usados corretamente no check-in (F06)
- [ ] Código, eventId e status dos ingressos comprados pela API de parceiros (F05) são usados corretamente no check-in (F06)
- [ ] Lotação e status do evento (F03) são usados corretamente pelo painel (F07) para calcular vagas disponíveis
- [ ] Ingressos da vitrine (F04) são contabilizados corretamente pelo painel (F07)
- [ ] Ingressos da API de parceiros (F05) são contabilizados corretamente pelo painel (F07)
- [ ] Flag `checkedIn` (F06) é usada corretamente pelo painel (F07) para contar check-ins
