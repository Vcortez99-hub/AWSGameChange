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
exports.SimpleMCPDashboard = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
const ClientContext_1 = require("../contexts/ClientContext");
const useMCP_1 = require("../hooks/useMCP");
const AWSConnectionDialog_1 = __importDefault(require("../components/AWSConnectionDialog"));
const MCPStatusIndicator_1 = __importDefault(require("../components/MCPStatusIndicator"));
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
const mcpOptions = [
    { id: 'security-analyzer', name: 'Security Analyzer MCP', icon: <icons_material_1.Security color="error"/> },
    { id: 'cost-optimizer', name: 'Cost Optimizer MCP', icon: <icons_material_1.AttachMoney color="success"/> },
    { id: 'performance-monitor', name: 'Performance Monitor MCP', icon: <icons_material_1.Speed color="primary"/> },
];
const awsAccounts = [
    { id: 'prod-001', name: 'Produção Principal', region: 'us-east-1' },
    { id: 'dev-002', name: 'Desenvolvimento', region: 'us-west-2' },
    { id: 'staging-003', name: 'Staging', region: 'eu-west-1' },
];
const actionsByMCP = {
    'security-analyzer': [
        'Análise de IAM Policies',
        'Security Groups Audit',
        'Compliance LGPD/GDPR',
        'Vulnerability Assessment'
    ],
    'cost-optimizer': [
        'Right Sizing Analysis',
        'Reserved Instances Optimization',
        'Unused Resources Detection',
        'Cost Anomaly Detection'
    ],
    'performance-monitor': [
        'CloudWatch Metrics Analysis',
        'Application Performance Monitoring',
        'Database Performance Tuning',
        'Network Latency Analysis'
    ]
};
const SimpleMCPDashboard = () => {
    const { clients, selectedClient, selectClient } = (0, ClientContext_1.useClient)();
    const mcp = (0, useMCP_1.useMCP)();
    const [activeStep, setActiveStep] = (0, react_1.useState)(0);
    const [selectedMCP, setSelectedMCP] = (0, react_1.useState)('');
    const [selectedAccounts, setSelectedAccounts] = (0, react_1.useState)([]);
    const [selectedActions, setSelectedActions] = (0, react_1.useState)([]);
    const [isExecuting, setIsExecuting] = (0, react_1.useState)(false);
    const [executionProgress, setExecutionProgress] = (0, react_1.useState)(0);
    const [showClientDialog, setShowClientDialog] = (0, react_1.useState)(false);
    const [showAWSDialog, setShowAWSDialog] = (0, react_1.useState)(false);
    // Verificar se há cliente selecionado ao carregar
    (0, react_1.useEffect)(() => {
        if (!selectedClient && clients.length > 0) {
            setShowClientDialog(true);
        }
    }, [selectedClient, clients]);
    const handleClientSelect = (clientId) => {
        const client = clients.find(c => c.id === clientId);
        if (client) {
            selectClient(client);
            setShowClientDialog(false);
            react_hot_toast_1.default.success(`Cliente ${client.name} selecionado!`);
        }
    };
    const handleNext = () => {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
    };
    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    };
    const handleMCPChange = (mcpId) => {
        setSelectedMCP(mcpId);
        setSelectedActions([]); // Reset actions when MCP changes
    };
    const handleAccountToggle = (accountId) => {
        setSelectedAccounts(prev => prev.includes(accountId)
            ? prev.filter(id => id !== accountId)
            : [...prev, accountId]);
    };
    const handleActionToggle = (action) => {
        setSelectedActions(prev => prev.includes(action)
            ? prev.filter(a => a !== action)
            : [...prev, action]);
    };
    const handleExecute = () => {
        setIsExecuting(true);
        setExecutionProgress(0);
        handleNext();
        // Simular execução
        const interval = setInterval(() => {
            setExecutionProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setIsExecuting(false);
                    return 100;
                }
                return prev + 10;
            });
        }, 500);
    };
    // Handlers para MCP
    const handleAWSConnect = async (credentials) => {
        try {
            await mcp.initializeAWS(credentials);
            setShowAWSDialog(false);
            react_hot_toast_1.default.success('Conectado à AWS via MCP com sucesso!');
        }
        catch (error) {
            react_hot_toast_1.default.error('Erro ao conectar à AWS via MCP');
            console.error('AWS connection error:', error);
        }
    };
    const handleMCPConnect = () => {
        if (mcp.status === 'disconnected') {
            setShowAWSDialog(true);
        }
    };
    const handleMCPDisconnect = async () => {
        try {
            await mcp.disconnect();
            react_hot_toast_1.default.success('Desconectado do MCP');
        }
        catch (error) {
            react_hot_toast_1.default.error('Erro ao desconectar do MCP');
        }
    };
    const handleMCPRefresh = async () => {
        try {
            // Implementar refresh se necessário
            react_hot_toast_1.default.success('Status MCP atualizado');
        }
        catch (error) {
            react_hot_toast_1.default.error('Erro ao atualizar status MCP');
        }
    };
    const canProceedToNext = () => {
        switch (activeStep) {
            case 0: return selectedMCP !== '';
            case 1: return selectedAccounts.length > 0;
            case 2: return selectedActions.length > 0;
            default: return false;
        }
    };
    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (<material_1.Box>
            <material_1.FormControl fullWidth sx={{ mb: 3 }}>
              <material_1.InputLabel>Selecione um MCP</material_1.InputLabel>
              <material_1.Select value={selectedMCP} label="Selecione um MCP" onChange={(e) => handleMCPChange(e.target.value)}>
                {mcpOptions.map((mcp) => (<material_1.MenuItem key={mcp.id} value={mcp.id}>
                    <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {mcp.icon}
                      {mcp.name}
                    </material_1.Box>
                  </material_1.MenuItem>))}
              </material_1.Select>
            </material_1.FormControl>

            {selectedMCP && (<material_1.Alert severity="success">
                MCP selecionado: {mcpOptions.find(m => m.id === selectedMCP)?.name}
              </material_1.Alert>)}
          </material_1.Box>);
            case 1:
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Selecione as Contas AWS
            </material_1.Typography>
            <material_1.FormGroup>
              {awsAccounts.map((account) => (<material_1.FormControlLabel key={account.id} control={<material_1.Checkbox checked={selectedAccounts.includes(account.id)} onChange={() => handleAccountToggle(account.id)}/>} label={<material_1.Box>
                      <material_1.Typography variant="body1">{account.name}</material_1.Typography>
                      <material_1.Typography variant="caption" color="text.secondary">
                        {account.region}
                      </material_1.Typography>
                    </material_1.Box>}/>))}
            </material_1.FormGroup>

            {selectedAccounts.length > 0 && (<material_1.Alert severity="info" sx={{ mt: 2 }}>
                {selectedAccounts.length} conta(s) selecionada(s)
              </material_1.Alert>)}
          </material_1.Box>);
            case 2:
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Selecione as Ações para Executar
            </material_1.Typography>
            {selectedMCP && (<material_1.FormGroup>
                {actionsByMCP[selectedMCP]?.map((action) => (<material_1.FormControlLabel key={action} control={<material_1.Checkbox checked={selectedActions.includes(action)} onChange={() => handleActionToggle(action)}/>} label={action}/>))}
              </material_1.FormGroup>)}

            {selectedActions.length > 0 && (<material_1.Box sx={{ mt: 2 }}>
                <material_1.Typography variant="body2" gutterBottom>
                  Ações selecionadas:
                </material_1.Typography>
                <material_1.Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedActions.map((action) => (<material_1.Chip key={action} label={action} size="small"/>))}
                </material_1.Box>
              </material_1.Box>)}

            {selectedActions.length > 0 && (<material_1.Button variant="contained" color="primary" onClick={handleExecute} sx={{ mt: 3 }} startIcon={<icons_material_1.PlaylistAddCheck />}>
                Executar Ações Selecionadas
              </material_1.Button>)}
          </material_1.Box>);
            case 3:
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Execução em Andamento
            </material_1.Typography>
            
            <material_1.LinearProgress variant="determinate" value={executionProgress} sx={{ mb: 2 }}/>
            
            <material_1.Typography variant="body2" color="text.secondary">
              {executionProgress}% concluído
            </material_1.Typography>

            {executionProgress === 100 && (<material_1.Alert severity="success" sx={{ mt: 2 }}>
                Execução concluída com sucesso!
              </material_1.Alert>)}

            <material_1.Grid container spacing={2} sx={{ mt: 2 }}>
              <material_1.Grid item xs={12} md={4}>
                <material_1.Card>
                  <material_1.CardContent>
                    <material_1.Typography variant="h6" color="primary">
                      {selectedActions.length}
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Ações Executadas
                    </material_1.Typography>
                  </material_1.CardContent>
                </material_1.Card>
              </material_1.Grid>
              <material_1.Grid item xs={12} md={4}>
                <material_1.Card>
                  <material_1.CardContent>
                    <material_1.Typography variant="h6" color="success.main">
                      {selectedAccounts.length}
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Contas Processadas
                    </material_1.Typography>
                  </material_1.CardContent>
                </material_1.Card>
              </material_1.Grid>
              <material_1.Grid item xs={12} md={4}>
                <material_1.Card>
                  <material_1.CardContent>
                    <material_1.Typography variant="h6" color="info.main">
                      {Math.round(executionProgress / 10)}s
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Tempo Decorrido
                    </material_1.Typography>
                  </material_1.CardContent>
                </material_1.Card>
              </material_1.Grid>
            </material_1.Grid>
          </material_1.Box>);
            default:
                return 'Passo desconhecido';
        }
    };
    return (<material_1.Container maxWidth="xl" sx={{ py: 4 }}>
      <material_1.Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <material_1.Box>
          <material_1.Typography variant="h4" gutterBottom>
            MCP AWS Assessment Platform
          </material_1.Typography>
          <material_1.Typography variant="subtitle1" color="text.secondary">
            Sistema SaaS integrado com Model Context Protocols para análise automatizada de infraestrutura AWS
          </material_1.Typography>
        </material_1.Box>
        
        {/* Status MCP */}
        <MCPStatusIndicator_1.default status={mcp.status} onConnect={handleMCPConnect} onDisconnect={handleMCPDisconnect} onRefresh={handleMCPRefresh} lastUpdate={mcp.lastUpdate} error={mcp.error}/>
      </material_1.Box>
        
      {selectedClient && (<material_1.Alert severity="success" sx={{ mt: 2 }}>
          <strong>Cliente Selecionado:</strong> {selectedClient.name} - {selectedClient.company}
          <br />
          <material_1.Typography variant="caption">
            Conta AWS: {selectedClient.awsAccountId} | Região: {selectedClient.awsRegion}
          </material_1.Typography>
        </material_1.Alert>)}

      {!selectedClient ? (<material_1.Alert severity="warning" sx={{ mb: 4 }}>
          <strong>Selecione um cliente</strong> para iniciar o MCP Assessment.
        </material_1.Alert>) : (<material_1.Alert severity="info" sx={{ mb: 4 }}>
          <strong>Bem-vindo ao futuro dos assessments AWS!</strong> 
          Este sistema utiliza MCPs especializados para executar análises completas e automatizadas 
          da sua infraestrutura AWS em minutos, não semanas.
        </material_1.Alert>)}

      <material_1.Paper sx={{ p: 3 }} style={{ opacity: selectedClient ? 1 : 0.5, pointerEvents: selectedClient ? 'auto' : 'none' }}>
        <material_1.Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (<material_1.Step key={step.label}>
              <material_1.StepLabel icon={step.icon}>
                {step.label}
              </material_1.StepLabel>
              <material_1.StepContent>
                <material_1.Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {step.description}
                </material_1.Typography>
                
                {getStepContent(index)}
                
                <material_1.Box sx={{ mb: 2, mt: 3 }}>
                  <div>
                    {index < 3 && (<material_1.Button variant="contained" onClick={handleNext} sx={{ mt: 1, mr: 1 }} disabled={!canProceedToNext() || !selectedClient}>
                        {index === steps.length - 1 ? 'Finalizar' : 'Continuar'}
                      </material_1.Button>)}
                    <material_1.Button disabled={index === 0 || !selectedClient} onClick={handleBack} sx={{ mt: 1, mr: 1 }}>
                      Voltar
                    </material_1.Button>
                  </div>
                </material_1.Box>
              </material_1.StepContent>
            </material_1.Step>))}
        </material_1.Stepper>
      </material_1.Paper>

      {/* Resumo lateral */}
      {(selectedMCP || selectedAccounts.length > 0 || selectedActions.length > 0) && (<material_1.Paper sx={{ p: 3, mt: 3 }}>
          <material_1.Typography variant="h6" gutterBottom>
            Resumo da Configuração
          </material_1.Typography>
          <material_1.Grid container spacing={2}>
            {selectedMCP && (<material_1.Grid item xs={12} sm={4}>
                <material_1.Typography variant="caption" color="text.secondary">MCP Selecionado</material_1.Typography>
                <material_1.Typography variant="body2" fontWeight="bold">
                  {mcpOptions.find(m => m.id === selectedMCP)?.name}
                </material_1.Typography>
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

      {/* Diálogo de Seleção de Cliente */}
      <material_1.Dialog open={showClientDialog} onClose={() => { }} maxWidth="sm" fullWidth>
        <material_1.DialogTitle>Selecionar Cliente</material_1.DialogTitle>
        <material_1.DialogContent>
          <material_1.Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Selecione um cliente para realizar o MCP Assessment:
          </material_1.Typography>
          {clients.length === 0 ? (<material_1.Alert severity="warning">
              Nenhum cliente cadastrado. Vá para a página de Clientes para cadastrar um novo cliente.
            </material_1.Alert>) : (<material_1.FormControl fullWidth>
              <material_1.InputLabel>Cliente</material_1.InputLabel>
              <material_1.Select value="" label="Cliente" onChange={(e) => handleClientSelect(e.target.value)}>
                {clients.map((client) => (<material_1.MenuItem key={client.id} value={client.id}>
                    {client.name} - {client.company}
                  </material_1.MenuItem>))}
              </material_1.Select>
            </material_1.FormControl>)}
        </material_1.DialogContent>
        <material_1.DialogActions>
          {clients.length === 0 && (<material_1.Button onClick={() => window.location.href = '/clients'} variant="contained">
              Ir para Clientes
            </material_1.Button>)}
        </material_1.DialogActions>
      </material_1.Dialog>

      {/* Diálogo de Conexão AWS */}
      <AWSConnectionDialog_1.default open={showAWSDialog} onClose={() => setShowAWSDialog(false)} onConnect={handleAWSConnect} isLoading={mcp.status === 'connecting'} error={mcp.error}/>
    </material_1.Container>);
};
exports.SimpleMCPDashboard = SimpleMCPDashboard;
exports.default = exports.SimpleMCPDashboard;
//# sourceMappingURL=SimpleMCPDashboard.js.map