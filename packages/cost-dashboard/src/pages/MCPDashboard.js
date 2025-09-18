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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MCPDashboard = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const MCPSelector_1 = __importDefault(require("../components/MCPSelector"));
const AWSAccountSelector_1 = __importDefault(require("../components/AWSAccountSelector"));
const MCPActionsSelector_1 = __importDefault(require("../components/MCPActionsSelector"));
const steps = [
    {
        label: 'Selecionar MCP',
        description: 'Escolha o Model Context Protocol especializado para sua análise',
        icon: <icons_material_1.CloudQueue />
    },
    {
        label: 'Selecionar Contas AWS',
        description: 'Defina as contas AWS onde as análises serão executadas',
        icon: <icons_material_1.AccountCircle />
    },
    {
        label: 'Configurar Ações',
        description: 'Selecione as ações específicas que deseja executar',
        icon: <icons_material_1.PlaylistAddCheck />
    },
    {
        label: 'Executar e Monitorar',
        description: 'Acompanhe a execução e visualize os resultados',
        icon: <icons_material_1.Assessment />
    }
];
const MCPDashboard = () => {
    const [activeStep, setActiveStep] = (0, react_1.useState)(0);
    const [selectedMCP, setSelectedMCP] = (0, react_1.useState)('');
    const [selectedAccounts, setSelectedAccounts] = (0, react_1.useState)([]);
    const [selectedActions, setSelectedActions] = (0, react_1.useState)([]);
    const [isExecuting, setIsExecuting] = (0, react_1.useState)(false);
    const [executionResults, setExecutionResults] = (0, react_1.useState)([]);
    const [executionProgress, setExecutionProgress] = (0, react_1.useState)(0);
    const handleNext = () => {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
    };
    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };
    const handleReset = () => {
        setActiveStep(0);
        setSelectedMCP('');
        setSelectedAccounts([]);
        setSelectedActions([]);
        setExecutionResults([]);
        setExecutionProgress(0);
    };
    const handleMCPSelect = (mcpId) => {
        setSelectedMCP(mcpId);
        if (mcpId && activeStep === 0) {
            setTimeout(() => handleNext(), 500);
        }
    };
    const handleAccountSelect = (accountIds) => {
        setSelectedAccounts(accountIds);
        if (accountIds.length > 0 && activeStep === 1) {
            setTimeout(() => handleNext(), 500);
        }
    };
    const handleActionsSelect = (actionIds) => {
        setSelectedActions(actionIds);
    };
    const handleExecuteActions = (actionIds) => {
        setIsExecuting(true);
        setExecutionProgress(0);
        handleNext();
        // Simular execução das ações
        const totalActions = actionIds.length * selectedAccounts.length;
        let completedActions = 0;
        actionIds.forEach((actionId, actionIndex) => {
            selectedAccounts.forEach((accountId, accountIndex) => {
                setTimeout(() => {
                    completedActions++;
                    setExecutionProgress((completedActions / totalActions) * 100);
                    // Simular resultado da ação
                    const result = {
                        actionId: `${actionId}-${accountId}`,
                        actionName: `Ação ${actionIndex + 1} na Conta ${accountIndex + 1}`,
                        status: Math.random() > 0.1 ? 'completed' : 'error',
                        duration: Math.floor(Math.random() * 300) + 30,
                        outputs: [
                            'Relatório de análise gerado',
                            'Recomendações identificadas',
                            'Métricas coletadas'
                        ],
                        errors: Math.random() > 0.1 ? undefined : ['Erro de conectividade', 'Timeout na API']
                    };
                    setExecutionResults(prev => [...prev, result]);
                    if (completedActions === totalActions) {
                        setIsExecuting(false);
                    }
                }, (actionIndex * selectedAccounts.length + accountIndex) * 2000 + 1000);
            });
        });
    };
    const canProceedToNext = () => {
        switch (activeStep) {
            case 0:
                return selectedMCP !== '';
            case 1:
                return selectedAccounts.length > 0;
            case 2:
                return selectedActions.length > 0;
            default:
                return false;
        }
    };
    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (<MCPSelector_1.default onMCPSelect={handleMCPSelect} selectedMCP={selectedMCP}/>);
            case 1:
                return (<AWSAccountSelector_1.default onAccountSelect={() => { }} multiSelect={true} selectedAccounts={selectedAccounts} onMultiAccountSelect={handleAccountSelect}/>);
            case 2:
                return (<MCPActionsSelector_1.default selectedMCP={selectedMCP} selectedAccounts={selectedAccounts} onActionsSelect={handleActionsSelect} onExecuteActions={handleExecuteActions}/>);
            case 3:
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Execução em Andamento
            </material_1.Typography>
            
            {isExecuting && (<material_1.Box sx={{ mb: 3 }}>
                <material_1.Typography variant="body2" color="text.secondary" gutterBottom>
                  Progresso da Execução
                </material_1.Typography>
                <material_1.LinearProgress variant="determinate" value={executionProgress}/>
                <material_1.Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                  {Math.round(executionProgress)}% concluído
                </material_1.Typography>
              </material_1.Box>)}

            <material_1.Grid container spacing={2}>
              <material_1.Grid item xs={12} md={4}>
                <material_1.Card>
                  <material_1.CardContent>
                    <material_1.Typography variant="h6" color="primary">
                      {executionResults.filter(r => r.status === 'completed').length}
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Ações Concluídas
                    </material_1.Typography>
                  </material_1.CardContent>
                </material_1.Card>
              </material_1.Grid>
              <material_1.Grid item xs={12} md={4}>
                <material_1.Card>
                  <material_1.CardContent>
                    <material_1.Typography variant="h6" color="error">
                      {executionResults.filter(r => r.status === 'error').length}
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Ações com Erro
                    </material_1.Typography>
                  </material_1.CardContent>
                </material_1.Card>
              </material_1.Grid>
              <material_1.Grid item xs={12} md={4}>
                <material_1.Card>
                  <material_1.CardContent>
                    <material_1.Typography variant="h6" color="info.main">
                      {executionResults.reduce((acc, r) => acc + r.duration, 0)}s
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Tempo Total
                    </material_1.Typography>
                  </material_1.CardContent>
                </material_1.Card>
              </material_1.Grid>
            </material_1.Grid>

            {executionResults.length > 0 && (<material_1.Box sx={{ mt: 3 }}>
                <material_1.Typography variant="h6" gutterBottom>
                  Resultados Detalhados
                </material_1.Typography>
                {executionResults.map((result, index) => (<material_1.Card key={index} sx={{ mb: 2 }}>
                    <material_1.CardContent>
                      <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <icons_material_1.CheckCircle color={result.status === 'completed' ? 'success' : 'error'}/>
                        <material_1.Typography variant="subtitle1">
                          {result.actionName}
                        </material_1.Typography>
                        <material_1.Chip label={`${result.duration}s`} size="small" variant="outlined"/>
                        <material_1.Chip label={result.status} size="small" color={result.status === 'completed' ? 'success' : 'error'}/>
                      </material_1.Box>
                      
                      {result.outputs && (<material_1.Box sx={{ mb: 1 }}>
                          <material_1.Typography variant="caption" color="text.secondary">
                            Outputs:
                          </material_1.Typography>
                          <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                            {result.outputs.map((output, i) => (<li key={i}>
                                <material_1.Typography variant="body2">{output}</material_1.Typography>
                              </li>))}
                          </ul>
                        </material_1.Box>)}
                      
                      {result.errors && (<material_1.Box>
                          <material_1.Typography variant="caption" color="error">
                            Erros:
                          </material_1.Typography>
                          <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                            {result.errors.map((error, i) => (<li key={i}>
                                <material_1.Typography variant="body2" color="error">{error}</material_1.Typography>
                              </li>))}
                          </ul>
                        </material_1.Box>)}
                    </material_1.CardContent>
                  </material_1.Card>))}
              </material_1.Box>)}

            {!isExecuting && executionResults.length > 0 && (<material_1.Alert severity="success" sx={{ mt: 2 }}>
                Execução concluída! Todos os resultados foram processados.
              </material_1.Alert>)}
          </material_1.Box>);
            default:
                return 'Passo desconhecido';
        }
    };
    return (<material_1.Container maxWidth="xl" sx={{ py: 4 }}>
      <material_1.Box sx={{ mb: 4 }}>
        <material_1.Typography variant="h4" gutterBottom>
          MCP AWS Assessment Platform
        </material_1.Typography>
        <material_1.Typography variant="subtitle1" color="text.secondary">
          Sistema SaaS integrado com Model Context Protocols para análise automatizada de infraestrutura AWS
        </material_1.Typography>
      </material_1.Box>

      <material_1.Alert severity="info" sx={{ mb: 4 }}>
        <strong>Bem-vindo ao futuro dos assessments AWS!</strong> 
        Este sistema utiliza MCPs especializados para executar análises completas e automatizadas 
        da sua infraestrutura AWS em minutos, não semanas.
      </material_1.Alert>

      <material_1.Paper sx={{ p: 3 }}>
        <material_1.Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (<material_1.Step key={step.label}>
              <material_1.StepLabel optional={index === steps.length - 1 ? (<material_1.Typography variant="caption">Último passo</material_1.Typography>) : null} icon={step.icon}>
                {step.label}
              </material_1.StepLabel>
              <material_1.StepContent>
                <material_1.Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {step.description}
                </material_1.Typography>
                
                {getStepContent(index)}
                
                <material_1.Box sx={{ mb: 2, mt: 3 }}>
                  <div>
                    {index < 3 && (<material_1.Button variant="contained" onClick={handleNext} sx={{ mt: 1, mr: 1 }} disabled={!canProceedToNext()}>
                        {index === steps.length - 1 ? 'Finalizar' : 'Continuar'}
                      </material_1.Button>)}
                    <material_1.Button disabled={index === 0} onClick={handleBack} sx={{ mt: 1, mr: 1 }}>
                      Voltar
                    </material_1.Button>
                  </div>
                </material_1.Box>
              </material_1.StepContent>
            </material_1.Step>))}
        </material_1.Stepper>
        
        {activeStep === steps.length && (<material_1.Paper square elevation={0} sx={{ p: 3 }}>
            <material_1.Typography variant="h6" gutterBottom>
              Assessment Concluído!
            </material_1.Typography>
            <material_1.Typography variant="body1" sx={{ mb: 2 }}>
              Todas as análises foram executadas com sucesso. 
              Você pode visualizar os relatórios detalhados ou iniciar um novo assessment.
            </material_1.Typography>
            <material_1.Button onClick={handleReset} sx={{ mt: 1, mr: 1 }}>
              Novo Assessment
            </material_1.Button>
            <material_1.Button variant="contained" sx={{ mt: 1, mr: 1 }}>
              Ver Relatórios
            </material_1.Button>
          </material_1.Paper>)}
      </material_1.Paper>

      {/* Resumo lateral */}
      {(selectedMCP || selectedAccounts.length > 0 || selectedActions.length > 0) && (<material_1.Paper sx={{ p: 3, mt: 3 }}>
          <material_1.Typography variant="h6" gutterBottom>
            Resumo da Configuração
          </material_1.Typography>
          <material_1.Grid container spacing={2}>
            {selectedMCP && (<material_1.Grid item xs={12} sm={4}>
                <material_1.Typography variant="caption" color="text.secondary">MCP Selecionado</material_1.Typography>
                <material_1.Typography variant="body2" fontWeight="bold">{selectedMCP}</material_1.Typography>
              </material_1.Grid>)}
            {selectedAccounts.length > 0 && (<material_1.Grid item xs={12} sm={4}>
                <material_1.Typography variant="caption" color="text.secondary">Contas AWS</material_1.Typography>
                <material_1.Typography variant="body2" fontWeight="bold">{selectedAccounts.length} contas</material_1.Typography>
              </material_1.Grid>)}
            {selectedActions.length > 0 && (<material_1.Grid item xs={12} sm={4}>
                <material_1.Typography variant="caption" color="text.secondary">Ações Configuradas</material_1.Typography>
                <material_1.Typography variant="body2" fontWeight="bold">{selectedActions.length} ações</material_1.Typography>
              </material_1.Grid>)}
          </material_1.Grid>
        </material_1.Paper>)}
    </material_1.Container>);
};
exports.MCPDashboard = MCPDashboard;
exports.default = exports.MCPDashboard;
//# sourceMappingURL=MCPDashboard.js.map