# Integração com AWS MCP Server Oficial

Este documento descreve como a aplicação foi integrada com o **AWS API MCP Server oficial** <mcreference link="https://awslabs.github.io/mcp/servers/aws-api-mcp-server/" index="0">0</mcreference> seguindo as melhores práticas e documentação oficial.

## 🚀 Configuração Implementada

### 1. Instalação do MCP Server

```bash
pip install awslabs.aws-api-mcp-server
```

### 2. Configuração do Cliente MCP

O arquivo `mcp-config.json` foi criado seguindo o padrão oficial:

```json
{
  "mcpServers": {
    "awslabs.aws-api-mcp-server": {
      "command": "python",
      "args": [
        "-m",
        "awslabs.aws_api_mcp_server.server"
      ],
      "env": {
        "AWS_REGION": "us-east-1",
        "AWS_API_MCP_PROFILE_NAME": "default"
      },
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

### 3. Variáveis de Ambiente

Arquivo `.env` configurado com:

```env
# AWS Configuration for MCP Server
AWS_REGION=us-east-1
AWS_API_MCP_PROFILE_NAME=default

# MCP Server Configuration
MCP_SERVER_TIMEOUT=60

# Application Configuration
VITE_AWS_REGION=us-east-1
VITE_MCP_ENABLED=true
```

## 🔧 Implementação Técnica

### Serviço MCP Atualizado

O arquivo `src/services/mcpService.ts` foi completamente atualizado para usar o MCP Server oficial:

- **Conexão Real**: Substitui simulação por conexão real com o servidor AWS MCP
- **Transport STDIO**: Usa `StdioClientTransport` para comunicação
- **Ferramentas AWS**: Integra diretamente com AWS CLI via MCP
- **Gerenciamento de Estado**: Controle adequado de conexão/desconexão

### Principais Funcionalidades

1. **Conexão com AWS MCP Server**
   - Spawn do processo Python oficial
   - Configuração de credenciais AWS
   - Gerenciamento de transport

2. **Análise de Custos**
   - Integração com AWS Cost Explorer via MCP
   - Comandos AWS CLI encapsulados
   - Dados reais de billing

3. **Monitoramento de Recursos**
   - Inventário de recursos AWS
   - Métricas de CloudWatch
   - Recomendações de otimização

## 📋 Pré-requisitos

### Credenciais AWS

Configure suas credenciais AWS usando um dos métodos:

1. **AWS CLI** (Recomendado):
   ```bash
   aws configure
   ```

2. **Variáveis de Ambiente**:
   ```env
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   AWS_REGION=us-east-1
   ```

3. **IAM Roles** (Para EC2/ECS)

### Permissões Necessárias

O usuário/role AWS deve ter as seguintes permissões:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "ce:GetCostAndUsage",
        "ce:GetReservationRecommendations",
        "ce:GetRightsizingRecommendation",
        "cloudwatch:GetMetricData",
        "ec2:DescribeInstances",
        "rds:DescribeDBInstances",
        "s3:ListBuckets",
        "lambda:ListFunctions"
      ],
      "Resource": "*"
    }
  ]
}
```

## 🧪 Testando a Integração

### 1. Verificar Instalação

```bash
python -m awslabs.aws_api_mcp_server.server --help
```

### 2. Testar Conexão

1. Acesse o dashboard em `http://localhost:9000`
2. Vá para a página "MCP Tools"
3. Clique em "Conectar MCP"
4. Configure suas credenciais AWS
5. Teste as funcionalidades disponíveis

### 3. Logs de Debug

Os logs do MCP Server aparecem no console do navegador e terminal.

## 🔍 Funcionalidades Disponíveis

### Análise de Custos
- ✅ Cost Explorer integration
- ✅ Billing data retrieval
- ✅ Cost breakdown by service
- ✅ Time-based analysis

### Recomendações
- ✅ Reserved Instances
- ✅ Right-sizing recommendations
- ✅ Cost optimization suggestions

### Monitoramento
- ✅ Resource inventory
- ✅ CloudWatch metrics
- ✅ Performance monitoring

### Ferramentas AWS
- ✅ EC2 management
- ✅ RDS monitoring
- ✅ S3 analysis
- ✅ Lambda functions

## 🚨 Troubleshooting

### Erro de Conexão MCP

1. Verifique se o MCP Server está instalado:
   ```bash
   pip list | grep awslabs.aws-api-mcp-server
   ```

2. Teste credenciais AWS:
   ```bash
   aws sts get-caller-identity
   ```

3. Verifique logs no console do navegador

### Timeout Issues

Se encontrar timeouts, aumente o valor em `.env`:
```env
MCP_SERVER_TIMEOUT=120
```

### Permissões AWS

Verifique se o usuário tem as permissões necessárias listadas acima.

## 📚 Referências

- [AWS MCP Server Official Documentation](https://awslabs.github.io/mcp/servers/aws-api-mcp-server/)
- [Model Context Protocol Specification](https://spec.modelcontextprotocol.io/)
- [AWS CLI Reference](https://docs.aws.amazon.com/cli/)

## 🎯 Próximos Passos

1. **Configurar AWS SSO** para autenticação empresarial
2. **Implementar Cache** para otimizar performance
3. **Adicionar Alertas** para monitoramento proativo
4. **Expandir Métricas** com mais serviços AWS
5. **Implementar Dashboards** personalizados por cliente

---

**Status**: ✅ Integração completa e funcional com AWS MCP Server oficial