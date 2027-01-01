# Implementation Plan: F03. Gestão de Eventos pelo Organizador

**Prerequisites:**
- F01 implementada: `Actor`, `assertOrganizer`, `assertOwnedBy`, middleware de autenticação, `getSession()`, gate de papel em `/organizador` e a tela "Evento não encontrado"
- Ambiente iniciado com `./scripts/init.sh` (Postgres via `docker-compose.yml`, banco de dev e banco `catraca_<branch>_test` migrados, `apps/backend/.env.test` gerado)
- Nenhuma dependência nova de pacote: Prisma, zod, Fastify, Next 16 e Tailwind já estão no projeto

### Stage 1: Domínio de Eventos e Ingressos

**1. Agregado Evento** - Crie a entidade de evento com seus value objects, a máquina de status (rascunho, publicado, cancelado) e os erros de domínio. As regras de início no futuro, lotação mínima frente às vagas ocupadas, preço positivo e bloqueio de evento cancelado seguem as seções 3 e 4 da spec.

**2. Agregado Ingresso** - Crie a entidade de ingresso mínima com seus status e a regra de liquidação que só age sobre ingresso pendente, além do erro de ingresso inexistente.

**3. Contratos de Persistência e Relógio** - Defina no domínio as interfaces do repositório e das consultas de evento, do repositório de ingresso e do relógio, incluindo a leitura com lock da linha do evento e os DTOs do catálogo à venda descritos na spec.

### Stage 2: Persistência

**4. Schema e Migration** - Adicione os models de evento e de ingresso com seus enums, relações, índices e checks ao schema, e gere a migration pelo script do projeto, completando à mão os checks indicados na seção 6 da spec.

**5. Unidade de Trabalho** - Implemente a unidade de trabalho sobre transações do Prisma, apoiada no contexto de transação já existente, para que repositórios e consultas participem da mesma transação.

**6. Repositórios, Consultas e Relógio** - Implemente as versões Prisma e em memória do repositório de evento, do repositório de ingresso e das consultas de evento, com os mappers, a cascata em um único comando e a liquidação condicional. Implemente também o relógio do sistema.

**7. Apoio de Teste** - Ajuste a limpeza do banco de teste para as novas tabelas e crie os builders de evento e de ingresso e o relógio falso nomeado, seguindo as convenções de teste da F01.

### Stage 3: Casos de Uso e HTTP

**8. Casos de Uso do Organizador** - Implemente criar, listar os próprios eventos, detalhar, editar, publicar e cancelar. Cada um aplica a política de acesso da F01 e, quando decide a partir da ocupação, trabalha dentro da unidade de trabalho com o evento bloqueado.

**9. Catálogo e Liquidação** - Implemente os casos de uso do catálogo de eventos à venda e da liquidação do pagamento, que as features seguintes consomem, conforme a tabela de interfaces in-process da spec.

**10. Rotas do Organizador** - Crie os handlers com validação de shape e as rotas da seção 5 da spec, registre-as no agregador de rotas e ligue todas as peças novas no composition root.

### Stage 4: Telas do Organizador

**11. Cliente Autenticado e Utilitários** - Estenda o cliente do backend no web para ler e enviar com o token da sessão, e crie os utilitários de fuso, formatação, leitura de preço e validação do formulário de evento.

**12. Componentes do Design System** - Porte para componentes tipados os primitivos do organizador do design system (situação, barra de ocupação, cartaz, prévia, cabeçalho da gestão, linha de evento, confirmação de cancelamento, aviso e formulário de evento), usando os tokens e utilitários Tailwind.

**13. Meus Eventos e Criar Evento** - Substitua a casca de "Meus eventos" pela lista real do organizador e crie a página de criação, ligada à ação de servidor que salva o rascunho e abre a gestão com o aviso correspondente.

**14. Gestão do Evento** - Crie a página de gestão com cabeçalho, ações por status, avisos, ocupação, modo de edição e confirmação de cancelamento, ligada às ações de servidor de salvar, publicar e cancelar e às mensagens de erro da seção 3 da spec. Evento inexistente ou de outro organizador leva à tela "Evento não encontrado".
