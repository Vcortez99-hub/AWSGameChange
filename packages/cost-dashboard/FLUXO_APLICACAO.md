# Fluxo da Aplicação MCP AWS Assessment Platform

## Visão Geral
Esta aplicação é um sistema SaaS integrado com Model Context Protocols (MCPs) para análise automatizada de infraestrutura AWS. O fluxo principal segue uma sequência lógica de cadastro, seleção e execução de assessments.

## Fluxo Principal

### 1. Cadastro de Cliente
**Página:** `/clients`
**Componente:** `ClientsPage.tsx`

- **Objetivo:** Cadastrar novos clientes com suas informações AWS
- **Campos obrigatórios:**
  - Nome do cliente
  - Email
  - Empresa
  - ID da Conta AWS (12 dígitos)
  - Região AWS
- **Funcionalidades:**
  - Criar novo cliente
  - Editar cliente existente
  - Visualizar lista de clientes
  - Excluir cliente

### 2. Seleção de Cliente
**Página:** `/simple-mcp` (SimpleMCPDashboard)
**Componente:** `SimpleMCPDashboard.tsx`

- **Objetivo:** Selecionar um cliente cadastrado para realizar o assessment
- **Fluxo:**
  1. Ao acessar a página, um diálogo de seleção é exibido
  2. Lista todos os clientes cadastrados
  3. Permite selecionar um cliente específico
  4. Se não há clientes, redireciona para a página de cadastro
- **Validação:** Só permite prosseguir com cliente selecionado

### 3. MCP Assessment
**Página:** `/simple-mcp` (após seleção do cliente)
**Componente:** `SimpleMCPDashboard.tsx`

- **Objetivo:** Executar análises automatizadas da infraestrutura AWS
- **Etapas do Assessment:**
  1. **Selecionar MCP:** Escolher o protocolo especializado
  2. **Selecionar Contas AWS:** Definir contas para análise
  3. **Configurar Ações:** Selecionar ações específicas
  4. **Executar e Monitorar:** Acompanhar execução e resultados

## Componentes Principais

### MCPs Disponíveis
- **Security Auditor MCP:** Auditoria de segurança
- **Cost Optimizer MCP:** Otimização de custos
- **Performance Analyzer MCP:** Análise de performance
- **Compliance Auditor MCP:** Auditoria de compliance
- **Architecture Reviewer MCP:** Revisão de arquitetura

### Funcionalidades por Etapa

#### Etapa 1: Seleção MCP
- Visualização de cards com MCPs disponíveis
- Informações sobre capacidades de cada MCP
- Seleção automática avança para próxima etapa

#### Etapa 2: Seleção de Contas AWS
- Lista de contas AWS do cliente
- Seleção múltipla de contas
- Validação de permissões

#### Etapa 3: Configuração de Ações
- Ações específicas por MCP selecionado
- Estimativa de tempo por ação
- Nível de risco por ação
- Seleção múltipla de ações

#### Etapa 4: Execução e Monitoramento
- Barra de progresso da execução
- Resultados em tempo real
- Métricas de performance
- Relatórios detalhados

## Contextos e Estados

### ClientContext
- Gerencia lista de clientes
- Persiste dados no localStorage
- Fornece CRUD para clientes
- Mantém cliente selecionado

### Estados da Aplicação
- `selectedClient`: Cliente atualmente selecionado
- `showClientDialog`: Controla exibição do diálogo de seleção
- `activeStep`: Etapa atual do stepper
- `selectedMCP`: MCP selecionado
- `selectedAccounts`: Contas AWS selecionadas
- `selectedActions`: Ações configuradas
- `executionProgress`: Progresso da execução

## Navegação

### Rotas Principais
- `/` - Dashboard principal
- `/clients` - Gerenciamento de clientes
- `/simple-mcp` - MCP Assessment simplificado
- `/mcp` - MCP Dashboard completo
- `/analysis` - Página de análises
- `/reports` - Relatórios

### Fluxo de Navegação Recomendado
1. Acessar `/clients` para cadastrar clientes
2. Ir para `/simple-mcp` para executar assessments
3. Selecionar cliente no diálogo
4. Seguir o stepper para completar o assessment
5. Visualizar resultados na mesma página

## Validações e Tratamento de Erros

### Validações de Cliente
- Campos obrigatórios preenchidos
- Formato válido do ID da conta AWS
- Email em formato válido

### Validações de Assessment
- Cliente selecionado obrigatório
- MCP selecionado obrigatório
- Pelo menos uma conta AWS selecionada
- Pelo menos uma ação configurada

### Tratamento de Erros
- Mensagens de erro via toast notifications
- Validação em tempo real nos formulários
- Fallbacks para estados de erro
- Logs detalhados para debugging

## Tecnologias Utilizadas

### Frontend
- React 18 com TypeScript
- Material-UI (MUI) para componentes
- React Router para navegação
- Framer Motion para animações
- React Hot Toast para notificações

### Estado e Dados
- Context API para gerenciamento de estado
- localStorage para persistência local
- React Query para cache de dados (em algumas páginas)

### Build e Desenvolvimento
- Vite como bundler
- Hot Module Replacement (HMR)
- TypeScript para tipagem estática

## Próximos Passos

### Melhorias Planejadas
1. Integração com APIs reais dos MCPs
2. Autenticação e autorização
3. Persistência em banco de dados
4. Relatórios em PDF/Excel
5. Dashboard de métricas em tempo real
6. Notificações por email
7. Agendamento de assessments

### Otimizações
1. Lazy loading de componentes
2. Memoização de componentes pesados
3. Otimização de bundle size
4. PWA capabilities
5. Testes automatizados