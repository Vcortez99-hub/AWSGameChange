"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.MCPActionsSelector = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const mcpActionsMap = {
    'security-analyzer': [
        {
            id: 'iam-analysis',
            name: 'Análise IAM',
            description: 'Verificação completa de políticas, usuários e permissões IAM',
            icon: '🔐',
            actions: [
                {
                    id: 'iam-policy-audit',
                    name: 'Auditoria de Políticas IAM',
                    description: 'Analisa todas as políticas IAM em busca de permissões excessivas e vulnerabilidades',
                    category: 'iam-analysis',
                    estimatedTime: '5-10 min',
                    riskLevel: 'low',
                    outputs: ['Relatório de políticas', 'Recomendações de segurança', 'Lista de permissões excessivas'],
                    enabled: true
                },
                {
                    id: 'unused-access-keys',
                    name: 'Chaves de Acesso Não Utilizadas',
                    description: 'Identifica chaves de acesso antigas ou não utilizadas que devem ser rotacionadas',
                    category: 'iam-analysis',
                    estimatedTime: '2-5 min',
                    riskLevel: 'medium',
                    outputs: ['Lista de chaves antigas', 'Recomendações de rotação'],
                    enabled: true
                },
                {
                    id: 'root-account-usage',
                    name: 'Uso da Conta Root',
                    description: 'Verifica atividades recentes da conta root e recomenda MFA',
                    category: 'iam-analysis',
                    estimatedTime: '1-2 min',
                    riskLevel: 'high',
                    outputs: ['Histórico de uso root', 'Status MFA', 'Recomendações de segurança'],
                    enabled: true
                }
            ]
        },
        {
            id: 'network-security',
            name: 'Segurança de Rede',
            description: 'Análise de Security Groups, NACLs e configurações de rede',
            icon: '🛡️',
            actions: [
                {
                    id: 'security-groups-audit',
                    name: 'Auditoria de Security Groups',
                    description: 'Verifica regras de Security Groups em busca de configurações inseguras',
                    category: 'network-security',
                    estimatedTime: '3-7 min',
                    riskLevel: 'medium',
                    outputs: ['Regras inseguras', 'Portas abertas desnecessárias', 'Recomendações'],
                    enabled: true
                },
                {
                    id: 'open-ports-scan',
                    name: 'Scan de Portas Abertas',
                    description: 'Identifica portas abertas publicamente e avalia riscos',
                    category: 'network-security',
                    estimatedTime: '5-15 min',
                    riskLevel: 'high',
                    outputs: ['Lista de portas abertas', 'Análise de riscos', 'Plano de remediação'],
                    enabled: true
                }
            ]
        },
        {
            id: 'compliance-check',
            name: 'Verificação de Compliance',
            description: 'Verificação automática de frameworks de compliance',
            icon: '📋',
            actions: [
                {
                    id: 'lgpd-compliance',
                    name: 'Compliance LGPD',
                    description: 'Verifica conformidade com a Lei Geral de Proteção de Dados',
                    category: 'compliance-check',
                    estimatedTime: '10-20 min',
                    riskLevel: 'medium',
                    outputs: ['Relatório LGPD', 'Não conformidades', 'Plano de adequação'],
                    enabled: true
                },
                {
                    id: 'cis-benchmarks',
                    name: 'CIS Benchmarks',
                    description: 'Avalia conformidade com CIS AWS Foundations Benchmark',
                    category: 'compliance-check',
                    estimatedTime: '15-30 min',
                    riskLevel: 'low',
                    outputs: ['Score CIS', 'Controles falhando', 'Guia de implementação'],
                    enabled: true
                }
            ]
        }
    ],
    'cost-optimizer': [
        {
            id: 'resource-optimization',
            name: 'Otimização de Recursos',
            description: 'Identificação de recursos subutilizados e oportunidades de economia',
            icon: '💰',
            actions: [
                {
                    id: 'right-sizing-analysis',
                    name: 'Análise de Right Sizing',
                    description: 'Identifica instâncias EC2 superdimensionadas ou subutilizadas',
                    category: 'resource-optimization',
                    estimatedTime: '10-15 min',
                    riskLevel: 'low',
                    outputs: ['Recomendações de redimensionamento', 'Economia estimada', 'Plano de migração'],
                    enabled: true
                },
                {
                    id: 'unused-resources',
                    name: 'Recursos Não Utilizados',
                    description: 'Encontra recursos AWS que não estão sendo utilizados',
                    category: 'resource-optimization',
                    estimatedTime: '5-10 min',
                    riskLevel: 'low',
                    outputs: ['Lista de recursos ociosos', 'Custo de recursos ociosos', 'Recomendações de remoção'],
                    enabled: true
                },
                {
                    id: 'storage-optimization',
                    name: 'Otimização de Armazenamento',
                    description: 'Analisa uso de S3, EBS e outros serviços de armazenamento',
                    category: 'resource-optimization',
                    estimatedTime: '8-12 min',
                    riskLevel: 'low',
                    outputs: ['Análise de classes de armazenamento', 'Oportunidades de lifecycle', 'Economia projetada'],
                    enabled: true
                }
            ]
        },
        {
            id: 'cost-analysis',
            name: 'Análise de Custos',
            description: 'Análise detalhada de gastos e tendências de custo',
            icon: '📊',
            actions: [
                {
                    id: 'cost-anomaly-detection',
                    name: 'Detecção de Anomalias de Custo',
                    description: 'Identifica picos incomuns de gastos e suas causas',
                    category: 'cost-analysis',
                    estimatedTime: '5-8 min',
                    riskLevel: 'low',
                    outputs: ['Anomalias detectadas', 'Análise de causa raiz', 'Alertas configurados'],
                    enabled: true
                },
                {
                    id: 'reserved-instances-analysis',
                    name: 'Análise de Reserved Instances',
                    description: 'Avalia oportunidades de Reserved Instances e Savings Plans',
                    category: 'cost-analysis',
                    estimatedTime: '12-18 min',
                    riskLevel: 'low',
                    outputs: ['Recomendações RI', 'ROI projetado', 'Estratégia de compra'],
                    enabled: true
                }
            ]
        }
    ],
    'performance-monitor': [
        {
            id: 'infrastructure-monitoring',
            name: 'Monitoramento de Infraestrutura',
            description: 'Análise de performance de recursos AWS',
            icon: '⚡',
            actions: [
                {
                    id: 'ec2-performance-analysis',
                    name: 'Análise de Performance EC2',
                    description: 'Monitora CPU, memória e I/O de instâncias EC2',
                    category: 'infrastructure-monitoring',
                    estimatedTime: '8-15 min',
                    riskLevel: 'low',
                    outputs: ['Métricas de performance', 'Gargalos identificados', 'Recomendações de otimização'],
                    enabled: true
                },
                {
                    id: 'database-performance',
                    name: 'Performance de Banco de Dados',
                    description: 'Analisa performance de RDS, DynamoDB e outros bancos',
                    category: 'infrastructure-monitoring',
                    estimatedTime: '10-20 min',
                    riskLevel: 'medium',
                    outputs: ['Métricas de DB', 'Queries lentas', 'Recomendações de tuning'],
                    enabled: true
                }
            ]
        }
    ],
    'compliance-auditor': [
        {
            id: 'regulatory-compliance',
            name: 'Compliance Regulatório',
            description: 'Verificação de conformidade com regulamentações',
            icon: '⚖️',
            actions: [
                {
                    id: 'sox-compliance',
                    name: 'Compliance SOX',
                    description: 'Verifica controles SOX em recursos AWS',
                    category: 'regulatory-compliance',
                    estimatedTime: '20-30 min',
                    riskLevel: 'medium',
                    outputs: ['Relatório SOX', 'Controles avaliados', 'Não conformidades'],
                    enabled: true
                },
                {
                    id: 'pci-dss-assessment',
                    name: 'Assessment PCI DSS',
                    description: 'Avalia conformidade com PCI DSS para dados de cartão',
                    category: 'regulatory-compliance',
                    estimatedTime: '25-40 min',
                    riskLevel: 'high',
                    outputs: ['Score PCI DSS', 'Requisitos não atendidos', 'Plano de remediação'],
                    enabled: true
                }
            ]
        }
    ],
    'architecture-reviewer': [
        {
            id: 'well-architected-review',
            name: 'Well-Architected Review',
            description: 'Revisão baseada no AWS Well-Architected Framework',
            icon: '🏗️',
            actions: [
                {
                    id: 'reliability-pillar',
                    name: 'Pilar de Confiabilidade',
                    description: 'Avalia capacidade de recuperação e disponibilidade',
                    category: 'well-architected-review',
                    estimatedTime: '15-25 min',
                    riskLevel: 'medium',
                    outputs: ['Score de confiabilidade', 'Pontos de falha', 'Recomendações de melhoria'],
                    enabled: true
                },
                {
                    id: 'security-pillar',
                    name: 'Pilar de Segurança',
                    description: 'Revisa implementação de controles de segurança',
                    category: 'well-architected-review',
                    estimatedTime: '20-35 min',
                    riskLevel: 'high',
                    outputs: ['Assessment de segurança', 'Vulnerabilidades', 'Roadmap de segurança'],
                    enabled: true
                }
            ]
        }
    ]
};
const riskColors = {
    low: '#4caf50',
    medium: '#ff9800',
    high: '#f44336'
};
const MCPActionsSelector = ({ selectedMCP, selectedAccounts, onActionsSelect, onExecuteActions }) => {
    const [selectedActions, setSelectedActions] = (0, react_1.useState)([]);
    const [runningActions, setRunningActions] = (0, react_1.useState)([]);
    const [actionStatuses, setActionStatuses] = (0, react_1.useState)({});
    const [actionProgress, setActionProgress] = (0, react_1.useState)({});
    const categories = mcpActionsMap[selectedMCP] || [];
    const handleActionToggle = (actionId) => {
        const newSelection = selectedActions.includes(actionId)
            ? selectedActions.filter(id => id !== actionId)
            : [...selectedActions, actionId];
        setSelectedActions(newSelection);
        onActionsSelect(newSelection);
    };
    const handleSelectAll = (categoryId) => {
        const category = categories.find(cat => cat.id === categoryId);
        if (!category)
            return;
        const categoryActionIds = category.actions.map(action => action.id);
        const allSelected = categoryActionIds.every(id => selectedActions.includes(id));
        let newSelection;
        if (allSelected) {
            newSelection = selectedActions.filter(id => !categoryActionIds.includes(id));
        }
        else {
            newSelection = [...new Set([...selectedActions, ...categoryActionIds])];
        }
        setSelectedActions(newSelection);
        onActionsSelect(newSelection);
    };
    const handleExecuteActions = () => {
        if (selectedActions.length === 0)
            return;
        setRunningActions(selectedActions);
        onExecuteActions(selectedActions);
        // Simular execução das ações
        selectedActions.forEach((actionId, index) => {
            setActionStatuses(prev => ({ ...prev, [actionId]: 'running' }));
            setActionProgress(prev => ({ ...prev, [actionId]: 0 }));
            // Simular progresso
            const interval = setInterval(() => {
                setActionProgress(prev => {
                    const currentProgress = prev[actionId] || 0;
                    if (currentProgress >= 100) {
                        clearInterval(interval);
                        setActionStatuses(prevStatus => ({ ...prevStatus, [actionId]: 'completed' }));
                        setRunningActions(prevRunning => prevRunning.filter(id => id !== actionId));
                        return prev;
                    }
                    return { ...prev, [actionId]: currentProgress + 10 };
                });
            }, 500);
        });
    };
    const getTotalEstimatedTime = () => {
        const actions = categories.flatMap(cat => cat.actions).filter(action => selectedActions.includes(action.id));
        return actions.reduce((total, action) => {
            const time = parseInt(action.estimatedTime.split('-')[1] || action.estimatedTime.split('-')[0]);
            return total + time;
        }, 0);
    };
    if (!selectedMCP) {
        return (<material_1.Alert severity="info">
        Selecione um MCP para ver as ações disponíveis
      </material_1.Alert>);
    }
    if (selectedAccounts.length === 0) {
        return (<material_1.Alert severity="warning">
        Selecione pelo menos uma conta AWS para executar as ações
      </material_1.Alert>);
    }
    return (<material_1.Box>
      <material_1.Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <material_1.Typography variant="h6">
          Ações Disponíveis - {selectedMCP}
        </material_1.Typography>
        <material_1.Box sx={{ display: 'flex', gap: 1 }}>
          <material_1.Chip label={`${selectedActions.length} selecionadas`} color={selectedActions.length > 0 ? 'primary' : 'default'}/>
          {selectedActions.length > 0 && (<material_1.Chip label={`~${getTotalEstimatedTime()} min`} variant="outlined" icon={<icons_material_1.Schedule />}/>)}
        </material_1.Box>
      </material_1.Box>

      <material_1.Alert severity="info" sx={{ mb: 3 }}>
        Selecione as ações que deseja executar nas contas AWS selecionadas. 
        As ações serão executadas em paralelo quando possível.
      </material_1.Alert>

      {categories.map((category) => (<material_1.Accordion key={category.id} defaultExpanded>
          <material_1.AccordionSummary expandIcon={<icons_material_1.ExpandMore />}>
            <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
              <material_1.Typography variant="h6">
                {category.icon} {category.name}
              </material_1.Typography>
              <material_1.Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                {category.description}
              </material_1.Typography>
              <material_1.Badge badgeContent={category.actions.filter(a => selectedActions.includes(a.id)).length} color="primary">
                <material_1.Button size="small" onClick={(e) => {
                e.stopPropagation();
                handleSelectAll(category.id);
            }}>
                  Selecionar Todos
                </material_1.Button>
              </material_1.Badge>
            </material_1.Box>
          </material_1.AccordionSummary>
          <material_1.AccordionDetails>
            <material_1.Grid container spacing={2}>
              {category.actions.map((action) => (<material_1.Grid item xs={12} md={6} key={action.id}>
                  <material_1.Card sx={{
                    height: '100%',
                    border: selectedActions.includes(action.id) ? 2 : 1,
                    borderColor: selectedActions.includes(action.id) ? 'primary.main' : 'divider'
                }}>
                    <material_1.CardContent>
                      <material_1.Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 2 }}>
                        <material_1.FormControlLabel control={<material_1.Checkbox checked={selectedActions.includes(action.id)} onChange={() => handleActionToggle(action.id)} disabled={runningActions.includes(action.id)}/>} label="" sx={{ m: 0 }}/>
                        <material_1.Box sx={{ flex: 1 }}>
                          <material_1.Typography variant="subtitle1" fontWeight="bold">
                            {action.name}
                          </material_1.Typography>
                          <material_1.Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {action.description}
                          </material_1.Typography>
                          
                          <material_1.Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                            <material_1.Chip label={action.estimatedTime} size="small" icon={<icons_material_1.Schedule />}/>
                            <material_1.Chip label={action.riskLevel} size="small" sx={{
                    bgcolor: riskColors[action.riskLevel],
                    color: 'white',
                    textTransform: 'capitalize'
                }}/>
                          </material_1.Box>

                          {actionStatuses[action.id] && (<material_1.Box sx={{ mb: 2 }}>
                              <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                {actionStatuses[action.id] === 'running' && <icons_material_1.Schedule color="primary"/>}
                                {actionStatuses[action.id] === 'completed' && <icons_material_1.CheckCircle color="success"/>}
                                {actionStatuses[action.id] === 'error' && <icons_material_1.Error color="error"/>}
                                <material_1.Typography variant="caption">
                                  {actionStatuses[action.id] === 'running' && 'Executando...'}
                                  {actionStatuses[action.id] === 'completed' && 'Concluído'}
                                  {actionStatuses[action.id] === 'error' && 'Erro na execução'}
                                </material_1.Typography>
                              </material_1.Box>
                              {actionStatuses[action.id] === 'running' && (<material_1.LinearProgress variant="determinate" value={actionProgress[action.id] || 0}/>)}
                            </material_1.Box>)}

                          <material_1.Typography variant="caption" color="text.secondary">
                            <strong>Outputs:</strong> {action.outputs.join(', ')}
                          </material_1.Typography>
                        </material_1.Box>
                      </material_1.Box>
                    </material_1.CardContent>
                  </material_1.Card>
                </material_1.Grid>))}
            </material_1.Grid>
          </material_1.AccordionDetails>
        </material_1.Accordion>))}

      {selectedActions.length > 0 && (<material_1.Box sx={{ mt: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: 1, borderColor: 'divider' }}>
          <material_1.Typography variant="h6" gutterBottom>
            Resumo da Execução
          </material_1.Typography>
          <material_1.Grid container spacing={2} sx={{ mb: 2 }}>
            <material_1.Grid item xs={12} sm={4}>
              <material_1.Typography variant="body2" color="text.secondary">Ações Selecionadas</material_1.Typography>
              <material_1.Typography variant="h6">{selectedActions.length}</material_1.Typography>
            </material_1.Grid>
            <material_1.Grid item xs={12} sm={4}>
              <material_1.Typography variant="body2" color="text.secondary">Tempo Estimado</material_1.Typography>
              <material_1.Typography variant="h6">~{getTotalEstimatedTime()} min</material_1.Typography>
            </material_1.Grid>
            <material_1.Grid item xs={12} sm={4}>
              <material_1.Typography variant="body2" color="text.secondary">Contas AWS</material_1.Typography>
              <material_1.Typography variant="h6">{selectedAccounts.length}</material_1.Typography>
            </material_1.Grid>
          </material_1.Grid>
          <material_1.Button variant="contained" size="large" startIcon={<icons_material_1.PlayArrow />} onClick={handleExecuteActions} disabled={runningActions.length > 0} fullWidth>
            {runningActions.length > 0 ? 'Executando...' : 'Executar Ações Selecionadas'}
          </material_1.Button>
        </material_1.Box>)}
    </material_1.Box>);
};
exports.MCPActionsSelector = MCPActionsSelector;
exports.default = exports.MCPActionsSelector;
//# sourceMappingURL=MCPActionsSelector.js.map