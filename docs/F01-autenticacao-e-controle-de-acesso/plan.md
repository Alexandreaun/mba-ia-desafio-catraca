# Implementation Plan: F01. Autenticação e Controle de Acesso

**Prerequisites:**
- `bcryptjs` e `jose` em `apps/backend`; `jose` em `apps/web`
- `AUTH_JWT_SECRET` (mínimo de 32 caracteres) com o mesmo valor em `apps/backend/.env`, `apps/backend/.env.test` e `apps/web/.env.local`, escrito pelo `./scripts/init.sh`
- Banco `catraca_<branch>_test` criado e migrado pelo `./scripts/init.sh`
- Erro atual do web (`Cannot find module '@tailwindcss/turbopack'` em `GET /`) resolvido antes do Stage 4

### Stage 1: Domínio e Persistência

**1. Erros Genéricos e Política de Acesso** - Estenda os erros compartilhados do domínio com as categorias de autenticação, autorização, inexistência e requisição inválida. Crie a política de acesso reutilizável que verifica o papel de organizador e a posse de um recurso, conforme a seção 4 da spec.

**2. Modelo de Conta** - Crie a entidade de conta, seus value objects e os erros de domínio de cadastro e login, com as regras de validação descritas nas premissas da spec.

**3. Schema, Migration e Repositórios** - Adicione o model de usuário ao schema, gere a migration pelo script do projeto, e implemente o repositório Prisma, o repositório em memória e o mapper.

**4. Banco de Teste** - Ajuste os scripts de ambiente para criar, migrar e limpar o banco de teste da branch e gerar o arquivo de env de teste, e configure o runner de testes do backend para usá-lo.

### Stage 2: Casos de Uso e Gateways

**5. Gateways de Hash e de Token** - Defina no domínio as interfaces de hash de senha e de emissão/verificação de token, e implemente-as na infra com as bibliotecas escolhidas na spec.

**6. Caso de Uso de Cadastro** - Orquestre a checagem de e-mail único, o hash da senha, a persistência da conta de participante e a emissão do token.

**7. Caso de Uso de Login** - Orquestre a busca por e-mail, a comparação da senha e a emissão do token, com um único erro para qualquer falha de credencial.

### Stage 3: HTTP e Seed no Backend

**8. Formato de Erro da API** - Reescreva o mapeamento central de erros para o formato único do projeto, incluindo erros de validação de entrada e erros inesperados.

**9. Middleware de Autenticação** - Reescreva o middleware para identificar o chamador pelo token e expor seu id e papel na requisição, sem tomar decisões de autorização, e ligue-o ao adaptador do servidor.

**10. Handlers e Rotas de Cadastro e Login** - Implemente os handlers e registre as rotas de cadastro e login conforme os contratos de API da spec.

**11. Composition Root e Configuração** - Adicione o segredo de sessão à configuração validada e conecte todas as novas peças no ponto de composição do backend.

**12. Seed de Contas** - Implemente o seed idempotente das 2 contas de organizador e da conta de participante, faça o `init.sh` executá-lo após as migrations, e documente as credenciais no README.

### Stage 4: Frontend

**13. Tokens e Primitivos do Design System** - Leve os tokens do design system para o CSS global e porte para componentes tipados os primitivos usados por esta feature.

**14. Sessão e Proteção da Área do Organizador** - Implemente a leitura e verificação da sessão no servidor, a regra de destino após entrar e o proxy que manda quem não tem sessão para a tela de entrar.

**15. Rotas BFF de Autenticação** - Implemente as rotas do Next que traduzem os formulários para o backend, gravam ou apagam o cookie de sessão e devolvem o destino da navegação.

**16. Layout Raiz e Vitrine-Casca** - Coloque a barra de topo ciente da sessão, com saída da conta, no layout raiz e substitua a página inicial de exemplo pela casca da vitrine.

**17. Páginas de Entrar e Criar Conta** - Monte as duas páginas com os primitivos do design system, os estados de erro e o retorno ao destino informado.

**18. Área do Organizador** - Monte o layout protegido por papel, a tela de endereço inexistente e a casca de "Meus eventos", conforme os estados de "Acesso negado" do design.
