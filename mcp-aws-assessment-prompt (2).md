```

## 📊 PARTE 3: FRONTEND E DASHBOARD

### 3.1 Dashboard Principal

```typescript
// packages/web-interface/src/pages/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  LinearProgress,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Button,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Security,# 🚀 Prompt Master Definitivo: Sistema de Agentes MCP para AWS Assessment

## 🎯 VISÃO EXECUTIVA DO PROJETO

Você está construindo um **MCP AWS Assessment Platform** - um sistema revolucionário que utiliza o Model Context Protocol (MCP) da Anthropic para criar agentes inteligentes que se conectam automaticamente às contas AWS dos clientes, realizando assessments completos de segurança, custos, performance e compliance, gerando relatórios executivos e recomendações acionáveis em minutos ao invés de semanas.

### Resultado Final Esperado
- **Input**: Credenciais AWS do cliente (ou AWS SSO/Control Tower)
- **Process**: Agentes MCP analisam automaticamente toda a infraestrutura
- **Output**: Relatório executivo completo + Plano de ação priorizado + Estimativa de economia
- **Tempo**: De 3 semanas para 30 minutos
- **Precisão**: 99.9% de cobertura de recursos AWS

## 🏗️ PARTE 1: ARQUITETURA COMPLETA DO SISTEMA MCP

### 1.1 Estrutura Core do Sistema

```typescript
// Arquitetura de Microserviços com MCP
interface SystemArchitecture {
  core: {
    'mcp-orchestrator': {
      port: 8080,
      description: 'Orquestra todos os agentes MCP',
      tech: 'Node.js + TypeScript + MCP SDK'
    },
    'agent-factory': {
      port: 8081,
      description: 'Cria e gerencia agentes especializados',
      tech: 'Node.js + Docker + Kubernetes'
    },
    'aws-connector': {
      port: 8082,
      description: 'Gerencia conexões com AWS',
      tech: 'Node.js + AWS SDK v3 + SSO'
    },
    'assessment-engine': {
      port: 8083,
      description: 'Motor de análise e assessment',
      tech: 'Python + Pandas + TensorFlow'
    },
    'report-generator': {
      port: 8084,
      description: 'Gera relatórios executivos',
      tech: 'Node.js + React + D3.js'
    },
    'knowledge-base': {
      port: 8085,
      description: 'Base de conhecimento e best practices',
      tech: 'PostgreSQL + Redis + Elasticsearch'
    }
  }
}
```

### 1.2 Estrutura Completa do Projeto

```bash
mcp-aws-assessment/
├── packages/
│   ├── mcp-core/                    # Core MCP implementation
│   │   ├── src/
│   │   │   ├── server/
│   │   │   │   ├── MCPServer.ts
│   │   │   │   ├── AgentManager.ts
│   │   │   │   └── ProtocolHandler.ts
│   │   │   ├── client/
│   │   │   │   ├── MCPClient.ts
│   │   │   │   └── ConnectionPool.ts
│   │   │   ├── agents/
│   │   │   │   ├── BaseAgent.ts
│   │   │   │   ├── SecurityAgent.ts
│   │   │   │   ├── CostAgent.ts
│   │   │   │   ├── PerformanceAgent.ts
│   │   │   │   ├── ComplianceAgent.ts
│   │   │   │   └── ArchitectureAgent.ts
│   │   │   └── protocols/
│   │   │       ├── MCPProtocol.ts
│   │   │       └── AgentProtocol.ts
│   │   └── package.json
│   │
│   ├── aws-integration/             # AWS specific integrations
│   │   ├── src/
│   │   │   ├── connectors/
│   │   │   │   ├── AWSConnector.ts
│   │   │   │   ├── MultiAccountManager.ts
│   │   │   │   ├── OrganizationScanner.ts
│   │   │   │   └── ControlTowerIntegration.ts
│   │   │   ├── collectors/
│   │   │   │   ├── ResourceCollector.ts
│   │   │   │   ├── MetricsCollector.ts
│   │   │   │   ├── ConfigCollector.ts
│   │   │   │   ├── CostCollector.ts
│   │   │   │   └── SecurityCollector.ts
│   │   │   ├── analyzers/
│   │   │   │   ├── SecurityAnalyzer.ts
│   │   │   │   ├── CostOptimizer.ts
│   │   │   │   ├── PerformanceAnalyzer.ts
│   │   │   │   └── ComplianceChecker.ts
│   │   │   └── services/
│   │   │       ├── EC2Service.ts
│   │   │       ├── S3Service.ts
│   │   │       ├── RDSService.ts
│   │   │       ├── LambdaService.ts
│   │   │       ├── EKSService.ts
│   │   │       └── [... todos os serviços AWS]
│   │   └── package.json
│   │
│   ├── assessment-engine/           # Assessment logic
│   │   ├── src/
│   │   │   ├── rules/
│   │   │   │   ├── security-rules.yaml
│   │   │   │   ├── cost-rules.yaml
│   │   │   │   ├── performance-rules.yaml
│   │   │   │   └── compliance-rules.yaml
│   │   │   ├── scoring/
│   │   │   │   ├── ScoringEngine.ts
│   │   │   │   ├── RiskCalculator.ts
│   │   │   │   └── MaturityModel.ts
│   │   │   ├── recommendations/
│   │   │   │   ├── RecommendationEngine.ts
│   │   │   │   ├── PriorityMatrix.ts
│   │   │   │   └── ActionPlanGenerator.ts
│   │   │   └── ml/
│   │   │       ├── AnomalyDetection.py
│   │   │       ├── CostPrediction.py
│   │   │       └── PatternRecognition.py
│   │   └── package.json
│   │
│   ├── web-interface/               # Frontend
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── Assessment.tsx
│   │   │   │   ├── Reports.tsx
│   │   │   │   └── Settings.tsx
│   │   │   ├── components/
│   │   │   │   ├── AgentMonitor.tsx
│   │   │   │   ├── ResourceExplorer.tsx
│   │   │   │   ├── CostDashboard.tsx
│   │   │   │   └── SecurityHeatmap.tsx
│   │   │   └── services/
│   │   │       └── MCPService.ts
│   │   └── package.json
│   │
│   └── shared/                      # Shared utilities
│       ├── types/
│       ├── utils/
│       └── constants/
│
├── infrastructure/
│   ├── terraform/
│   │   ├── modules/
│   │   │   ├── mcp-server/
│   │   │   ├── agent-cluster/
│   │   │   └── monitoring/
│   │   └── environments/
│   │       ├── dev/
│   │       ├── staging/
│   │       └── production/
│   ├── kubernetes/
│   │   ├── base/
│   │   └── overlays/
│   └── docker/
│       ├── mcp-server.Dockerfile
│       └── agent.Dockerfile
│
├── config/
│   ├── mcp-config.yaml
│   ├── aws-services.yaml
│   └── assessment-rules.yaml
│
└── docs/
    ├── architecture/
    ├── mcp-protocol/
    └── api-reference/
```

## 💻 PARTE 2: IMPLEMENTAÇÃO CORE DO MCP SERVER

### 2.1 MCP Server Principal

```typescript
// packages/mcp-core/src/server/MCPServer.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { AWSConnector } from '../../aws-integration';
import { AgentManager } from './AgentManager';
import { AssessmentEngine } from '../../assessment-engine';

export class MCPAWSAssessmentServer {
  private server: Server;
  private awsConnector: AWSConnector;
  private agentManager: AgentManager;
  private assessmentEngine: AssessmentEngine;
  private activeAgents: Map<string, Agent> = new Map();

  constructor() {
    this.server = new Server(
      {
        name: 'mcp-aws-assessment',
        version: '1.0.0',
      },
      {
        capabilities: {
          resources: {
            list: true,
            read: true,
            subscribe: true,
          },
          tools: {
            call: true,
          },
          prompts: {
            list: true,
            get: true,
          },
        },
      }
    );

    this.initializeHandlers();
    this.initializeAgents();
  }

  private initializeHandlers(): void {
    // Handler para listar recursos AWS
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      const resources = await this.awsConnector.listAllResources();
      
      return {
        resources: resources.map(resource => ({
          uri: `aws://${resource.service}/${resource.id}`,
          mimeType: 'application/json',
          name: resource.name,
          metadata: {
            service: resource.service,
            region: resource.region,
            tags: resource.tags,
            createdAt: resource.createdAt,
          }
        }))
      };
    });

    // Handler para ler detalhes de recursos
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const resourceUri = request.params.uri;
      const resource = await this.awsConnector.getResourceDetails(resourceUri);
      
      return {
        contents: [
          {
            uri: resourceUri,
            mimeType: 'application/json',
            text: JSON.stringify(resource, null, 2),
          }
        ]
      };
    });

    // Handler para ferramentas de assessment
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'analyze_security',
            description: 'Perform comprehensive security assessment of AWS resources',
            inputSchema: {
              type: 'object',
              properties: {
                accountId: { type: 'string' },
                regions: { type: 'array', items: { type: 'string' } },
                services: { type: 'array', items: { type: 'string' } },
                depth: { type: 'string', enum: ['quick', 'standard', 'deep'] }
              },
              required: ['accountId']
            }
          },
          {
            name: 'optimize_costs',
            description: 'Analyze and optimize AWS costs',
            inputSchema: {
              type: 'object',
              properties: {
                accountId: { type: 'string' },
                period: { type: 'number', description: 'Days to analyze' },
                threshold: { type: 'number', description: 'Minimum savings threshold' }
              },
              required: ['accountId']
            }
          },
          {
            name: 'check_compliance',
            description: 'Check compliance against frameworks (PCI, HIPAA, SOC2, etc)',
            inputSchema: {
              type: 'object',
              properties: {
                accountId: { type: 'string' },
                frameworks: { 
                  type: 'array', 
                  items: { 
                    type: 'string',
                    enum: ['PCI-DSS', 'HIPAA', 'SOC2', 'ISO27001', 'GDPR', 'LGPD']
                  }
                }
              },
              required: ['accountId', 'frameworks']
            }
          },
          {
            name: 'assess_architecture',
            description: 'Analyze architecture against AWS Well-Architected Framework',
            inputSchema: {
              type: 'object',
              properties: {
                accountId: { type: 'string' },
                pillars: {
                  type: 'array',
                  items: {
                    type: 'string',
                    enum: ['operational-excellence', 'security', 'reliability', 'performance', 'cost', 'sustainability']
                  }
                }
              },
              required: ['accountId']
            }
          },
          {
            name: 'generate_report',
            description: 'Generate executive assessment report',
            inputSchema: {
              type: 'object',
              properties: {
                accountId: { type: 'string' },
                format: { type: 'string', enum: ['pdf', 'html', 'json', 'pptx'] },
                sections: { type: 'array', items: { type: 'string' } },
                language: { type: 'string', enum: ['en', 'pt-BR', 'es'] }
              },
              required: ['accountId']
            }
          }
        ]
      };
    });

    // Handler para executar ferramentas
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case 'analyze_security':
          return await this.performSecurityAnalysis(args);
        
        case 'optimize_costs':
          return await this.performCostOptimization(args);
        
        case 'check_compliance':
          return await this.performComplianceCheck(args);
        
        case 'assess_architecture':
          return await this.performArchitectureAssessment(args);
        
        case 'generate_report':
          return await this.generateExecutiveReport(args);
        
        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    });
  }

  private async performSecurityAnalysis(args: any): Promise<any> {
    // Criar agente de segurança
    const securityAgent = await this.agentManager.createAgent('security', {
      accountId: args.accountId,
      regions: args.regions || ['all'],
      depth: args.depth || 'standard'
    });

    // Executar análise
    const results = await securityAgent.execute({
      collectData: true,
      analyzeVulnerabilities: true,
      checkBestPractices: true,
      identifyRisks: true,
      generateRecommendations: true
    });

    // Processar resultados
    const analysis = this.assessmentEngine.processSecurityResults(results);

    return {
      content: [
        {
          type: 'text',
          text: `Security Assessment Complete for Account ${args.accountId}`,
        },
        {
          type: 'resource',
          resource: {
            uri: `assessment://security/${args.accountId}/${Date.now()}`,
            mimeType: 'application/json',
            text: JSON.stringify(analysis, null, 2)
          }
        }
      ],
      metadata: {
        criticalFindings: analysis.critical.length,
        highFindings: analysis.high.length,
        mediumFindings: analysis.medium.length,
        lowFindings: analysis.low.length,
        score: analysis.securityScore,
        executionTime: analysis.executionTime
      }
    };
  }

  private async performCostOptimization(args: any): Promise<any> {
    const costAgent = await this.agentManager.createAgent('cost', {
      accountId: args.accountId,
      period: args.period || 30,
      threshold: args.threshold || 100
    });

    const results = await costAgent.execute({
      analyzeUsagePatterns: true,
      identifyIdleResources: true,
      suggestRightSizing: true,
      findSavingsOpportunities: true,
      calculateROI: true
    });

    const optimization = this.assessmentEngine.processCostResults(results);

    return {
      content: [
        {
          type: 'text',
          text: `💰 Cost Optimization Analysis Complete
          
Total Potential Savings: $${optimization.totalSavings.toLocaleString()}/month
Quick Wins: ${optimization.quickWins.length} opportunities
Total Recommendations: ${optimization.recommendations.length}
ROI if implemented: ${optimization.roi}%`,
        },
        {
          type: 'resource',
          resource: {
            uri: `assessment://cost/${args.accountId}/${Date.now()}`,
            mimeType: 'application/json',
            text: JSON.stringify(optimization, null, 2)
          }
        }
      ]
    };
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('MCP AWS Assessment Server started successfully');
  }
}

// Inicialização
if (require.main === module) {
  const server = new MCPAWSAssessmentServer();
  server.start().catch(console.error);
}
```

### 2.2 Agent Manager - Gerenciador de Agentes

```typescript
// packages/mcp-core/src/server/AgentManager.ts
import { EventEmitter } from 'events';
import { Worker } from 'worker_threads';
import { Queue } from 'bull';
import Redis from 'ioredis';

export interface AgentConfig {
  type: 'security' | 'cost' | 'performance' | 'compliance' | 'architecture';
  accountId: string;
  regions?: string[];
  services?: string[];
  parallel?: boolean;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}

export class AgentManager extends EventEmitter {
  private agents: Map<string, Agent> = new Map();
  private workers: Map<string, Worker> = new Map();
  private queue: Queue;
  private redis: Redis;
  
  constructor() {
    super();
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    });
    
    this.queue = new Queue('agent-tasks', {
      redis: this.redis,
      defaultJobOptions: {
        removeOnComplete: true,
        removeOnFail: false,
      }
    });
    
    this.initializeWorkerPool();
  }

  private initializeWorkerPool(): void {
    const workerCount = parseInt(process.env.WORKER_COUNT || '4');
    
    for (let i = 0; i < workerCount; i++) {
      const worker = new Worker('./workers/agent-worker.js', {
        workerData: { workerId: i }
      });
      
      worker.on('message', this.handleWorkerMessage.bind(this));
      worker.on('error', this.handleWorkerError.bind(this));
      
      this.workers.set(`worker-${i}`, worker);
    }
  }

  async createAgent(type: AgentConfig['type'], config: Partial<AgentConfig>): Promise<Agent> {
    const agentId = `agent-${type}-${Date.now()}`;
    
    const agent = new Agent({
      id: agentId,
      type,
      ...config,
      manager: this,
    });
    
    await agent.initialize();
    this.agents.set(agentId, agent);
    
    this.emit('agent:created', { agentId, type });
    
    return agent;
  }

  async executeParallel(agents: Agent[], tasks: any[]): Promise<any[]> {
    const jobs = tasks.map((task, index) => ({
      name: `task-${index}`,
      data: task,
      opts: {
        priority: task.priority || 0,
        attempts: 3,
      }
    }));
    
    const results = await this.queue.addBulk(jobs);
    return Promise.all(results.map(job => job.finished()));
  }

  private handleWorkerMessage(message: any): void {
    const { type, agentId, data } = message;
    
    switch (type) {
      case 'progress':
        this.emit('agent:progress', { agentId, progress: data });
        break;
      
      case 'result':
        this.emit('agent:result', { agentId, result: data });
        break;
      
      case 'error':
        this.emit('agent:error', { agentId, error: data });
        break;
    }
  }

  private handleWorkerError(error: Error): void {
    console.error('Worker error:', error);
    this.emit('worker:error', error);
  }

  async shutdown(): Promise<void> {
    // Graceful shutdown
    await this.queue.close();
    
    for (const [id, worker] of this.workers) {
      await worker.terminate();
    }
    
    await this.redis.quit();
  }
}

// Agent Class
export class Agent {
  private id: string;
  private type: string;
  private config: AgentConfig;
  private manager: AgentManager;
  private status: 'idle' | 'running' | 'completed' | 'error' = 'idle';
  private progress: number = 0;

  constructor(config: any) {
    this.id = config.id;
    this.type = config.type;
    this.config = config;
    this.manager = config.manager;
  }

  async initialize(): Promise<void> {
    // Inicializar conexões AWS específicas do agente
    await this.setupAWSConnections();
    
    // Carregar regras e políticas
    await this.loadRules();
    
    // Preparar ambiente de execução
    await this.prepareEnvironment();
  }

  async execute(tasks: any): Promise<any> {
    this.status = 'running';
    this.progress = 0;
    
    try {
      const results = await this.runTasks(tasks);
      this.status = 'completed';
      this.progress = 100;
      
      return this.processResults(results);
      
    } catch (error) {
      this.status = 'error';
      throw error;
    }
  }

  private async setupAWSConnections(): Promise<void> {
    // Implementação específica por tipo de agente
  }

  private async loadRules(): Promise<void> {
    // Carregar regras de assessment
  }

  private async prepareEnvironment(): Promise<void> {
    // Preparar ambiente de execução
  }

  private async runTasks(tasks: any): Promise<any> {
    // Executar tarefas do agente
  }

  private processResults(results: any): any {
    // Processar resultados
    return results;
  }
}
```

### 2.3 AWS Connector - Integração com AWS

```typescript
// packages/aws-integration/src/connectors/AWSConnector.ts
import {
  STSClient,
  AssumeRoleCommand,
  GetCallerIdentityCommand,
} from '@aws-sdk/client-sts';
import {
  OrganizationsClient,
  ListAccountsCommand,
  ListOrganizationalUnitsForParentCommand,
} from '@aws-sdk/client-organizations';
import { 
  EC2Client,
  DescribeInstancesCommand,
  DescribeVpcsCommand,
  DescribeSubnetsCommand,
} from '@aws-sdk/client-ec2';
import {
  S3Client,
  ListBucketsCommand,
  GetBucketVersioningCommand,
  GetBucketEncryptionCommand,
} from '@aws-sdk/client-s3';
import {
  CloudWatchClient,
  GetMetricStatisticsCommand,
} from '@aws-sdk/client-cloudwatch';
import {
  CostExplorerClient,
  GetCostAndUsageCommand,
} from '@aws-sdk/client-cost-explorer';

export class AWSConnector {
  private stsClient: STSClient;
  private credentials: Map<string, any> = new Map();
  private clients: Map<string, any> = new Map();
  private accountCache: Map<string, any> = new Map();

  constructor() {
    this.stsClient = new STSClient({ region: 'us-east-1' });
  }

  async connectToAccount(accountId: string, roleArn?: string): Promise<void> {
    try {
      let credentials;
      
      if (roleArn) {
        // Assume role for cross-account access
        const assumeRoleResponse = await this.stsClient.send(
          new AssumeRoleCommand({
            RoleArn: roleArn,
            RoleSessionName: `MCPAssessment-${Date.now()}`,
            DurationSeconds: 3600,
          })
        );
        
        credentials = {
          accessKeyId: assumeRoleResponse.Credentials!.AccessKeyId!,
          secretAccessKey: assumeRoleResponse.Credentials!.SecretAccessKey!,
          sessionToken: assumeRoleResponse.Credentials!.SessionToken!,
        };
      } else {
        // Use default credentials
        credentials = null;
      }
      
      this.credentials.set(accountId, credentials);
      await this.initializeClients(accountId, credentials);
      
    } catch (error) {
      throw new Error(`Failed to connect to AWS account ${accountId}: ${error.message}`);
    }
  }

  private async initializeClients(accountId: string, credentials: any): Promise<void> {
    const config = credentials ? { credentials } : {};
    
    // Inicializar todos os clientes AWS necessários
    const clients = {
      ec2: new EC2Client({ ...config, region: 'us-east-1' }),
      s3: new S3Client({ ...config, region: 'us-east-1' }),
      cloudwatch: new CloudWatchClient({ ...config, region: 'us-east-1' }),
      costExplorer: new CostExplorerClient({ ...config, region: 'us-east-1' }),
      // ... adicionar todos os outros clientes necessários
    };
    
    this.clients.set(accountId, clients);
  }

  async listAllResources(accountId?: string): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    
    // Listar recursos de todos os serviços
    const [ec2Resources, s3Resources, rdsResources] = await Promise.all([
      this.listEC2Resources(accountId),
      this.listS3Resources(accountId),
      this.listRDSResources(accountId),
      // ... outros serviços
    ]);
    
    resources.push(...ec2Resources, ...s3Resources, ...rdsResources);
    
    return resources;
  }

  async listEC2Resources(accountId?: string): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const clients = this.getClients(accountId);
    
    // Listar todas as instâncias EC2
    const instancesResponse = await clients.ec2.send(new DescribeInstancesCommand({}));
    
    for (const reservation of instancesResponse.Reservations || []) {
      for (const instance of reservation.Instances || []) {
        resources.push({
          id: instance.InstanceId!,
          type: 'AWS::EC2::Instance',
          service: 'EC2',
          name: this.getTagValue(instance.Tags, 'Name') || instance.InstanceId!,
          region: instance.Placement?.AvailabilityZone?.slice(0, -1) || 'unknown',
          state: instance.State?.Name,
          tags: this.convertTags(instance.Tags),
          metadata: {
            instanceType: instance.InstanceType,
            platform: instance.Platform,
            vpcId: instance.VpcId,
            subnetId: instance.SubnetId,
            publicIp: instance.PublicIpAddress,
            privateIp: instance.PrivateIpAddress,
            launchTime: instance.LaunchTime,
          },
          cost: await this.getResourceCost('EC2', instance.InstanceId!),
          security: await this.getSecurityFindings('EC2', instance.InstanceId!),
        });
      }
    }
    
    return resources;
  }

  async listS3Resources(accountId?: string): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const clients = this.getClients(accountId);
    
    const bucketsResponse = await clients.s3.send(new ListBucketsCommand({}));
    
    for (const bucket of bucketsResponse.Buckets || []) {
      const [versioning, encryption, publicAccess] = await Promise.all([
        this.getBucketVersioning(bucket.Name!),
        this.getBucketEncryption(bucket.Name!),
        this.getBucketPublicAccess(bucket.Name!),
      ]);
      
      resources.push({
        id: bucket.Name!,
        type: 'AWS::S3::Bucket',
        service: 'S3',
        name: bucket.Name!,
        region: await this.getBucketRegion(bucket.Name!),
        createdAt: bucket.CreationDate,
        metadata: {
          versioning,
          encryption,
          publicAccess,
        },
        cost: await this.getResourceCost('S3', bucket.Name!),
        security: await this.getSecurityFindings('S3', bucket.Name!),
      });
    }
    
    return resources;
  }

  private async getResourceCost(service: string, resourceId: string): Promise<number> {
    const clients = this.getClients();
    
    try {
      const response = await clients.costExplorer.send(
        new GetCostAndUsageCommand({
          TimePeriod: {
            Start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            End: new Date().toISOString().split('T')[0],
          },
          Granularity: 'MONTHLY',
          Metrics: ['UnblendedCost'],
          Filter: {
            And: [
              {
                Dimensions: {
                  Key: 'SERVICE',
                  Values: [service],
                },
              },
              {
                Tags: {
                  Key: 'ResourceId',
                  Values: [resourceId],
                },
              },
            ],
          },
        })
      );
      
      const cost = response.ResultsByTime?.[0]?.Total?.UnblendedCost?.Amount;
      return cost ? parseFloat(cost) : 0;
      
    } catch (error) {
      console.error(`Error getting cost for ${service}/${resourceId}:`, error);
      return 0;
    }
  }

  private getClients(accountId?: string): any {
    return this.clients.get(accountId || 'default');
  }

  private getTagValue(tags: any[], key: string): string | undefined {
    return tags?.find(tag => tag.Key === key)?.Value;
  }

  private convertTags(tags: any[]): Record<string, string> {
    return tags?.reduce((acc, tag) => ({
      ...acc,
      [tag.Key]: tag.Value,
    }), {}) || {};
  }
}

// Interface para recursos AWS
export interface AWSResource {
  id: string;
  type: string;
  service: string;
  name: string;
  region: string;
  state?: string;
  tags: Record<string, string>;
  metadata: any;
  cost?: number;
  security?: any;
  createdAt?: Date;
}