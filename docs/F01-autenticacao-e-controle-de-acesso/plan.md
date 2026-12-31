# Implementation Plan: F01. Autenticação e Controle de Acesso

**Prerequisites:**
- `bcryptjs` e `jose` adicionados às dependências de `apps/backend`; `jose` também em `apps/web`
- `AUTH_JWT_SECRET` definido em `apps/backend/.env` e `apps/web/.env.local` (mesmo valor)
- `apps/backend/.env.test` apontando para um banco `catraca_test` dedicado

### Stage 1: Domínio e Persistência

**1. Modelo de Conta no Domínio** - Crie a entidade de conta e seus value objects (nome, e-mail, senha em texto puro, senha já hasheada, ID), com as regras de validação da Seção 6 do PRD. Adicione os erros de domínio correspondentes.

**2. Erros Genéricos Compartilhados** - Estenda `domain/_shared/errors.ts` com os erros de autenticação/autorização que vão ser reutilizados por toda feature futura que precisar de sessão ou de ocultar um recurso de outro dono.

**3. Schema e Migration do Banco** - Adicione o model de usuário ao `schema.prisma`, gere a migration, e implemente o repositório Prisma e seu mapper, seguindo o padrão de repository/queries já descrito nas referências do `clean-arch`.

**4. Repositório Fake para Testes** - Implemente a versão em memória do repositório de conta, substituível pela real (LSP).

### Stage 2: Casos de Uso e Gateways

**5. Gateways de Hash e de Token** - Defina as interfaces de hashing de senha e de emissão/verificação de token no domínio, e implemente-as na camada de infra com as bibliotecas escolhidas.

**6. Caso de Uso de Cadastro** - Orquestre a verificação de e-mail único, o hashing da senha, a persistência da conta, e a emissão do token de sessão.

**7. Caso de Uso de Login** - Orquestre a busca por e-mail, a comparação de senha, e a emissão do token, com erro genérico único para qualquer falha de credencial.

### Stage 3: HTTP e Controle de Acesso no Backend

**8. Middleware de Sessão** - Reescreva o middleware de autenticação para extrair e verificar o token do cabeçalho de autorização, populando o usuário autenticado da requisição.

**9. Portão de Papel** - Implemente o helper reutilizável que bloqueia uma rota para quem não tem sessão ou não tem o papel exigido, lançando os erros apropriados antes do handler interno.

**10. Handlers e Rotas de Cadastro/Login** - Implemente os handlers HTTP de cadastro e login (validação de formato, chamada ao caso de uso, mapeamento de erro) e registre as rotas.

**11. Ligação no Composition Root** - Instancie e conecte todas as novas peças em `main.ts`, incluindo a configuração da nova variável de ambiente.

### Stage 4: Frontend e Seed

**12. Leitura de Sessão no Next.js** - Implemente o utilitário que decodifica o cookie de sessão usando o mesmo segredo do backend, e o middleware de borda que protege a área do organizador.

**13. Páginas de Entrar e Criar Conta** - Monte as páginas usando os primitivos existentes do design system (`FormularioConta`, `LayoutConta`), com as rotas e os estados já definidos em `docs/design-system/pages/`.

**14. Rotas BFF de Autenticação** - Implemente os route handlers do Next.js que traduzem o payload do formulário para o formato do backend, chamam o backend, e gerenciam o cookie de sessão (criar, manter, apagar).

**15. Área do Organizador e Tela de Acesso Negado** - Monte o layout protegido de `/organizador` e a tela de acesso negado usando os primitivos correspondentes do design system.

**16. Seed de Contas** - Implemente o script de seed idempotente que provisiona as 2 contas de organizador e a conta de participante, documentando as credenciais no README para uso durante avaliação.
