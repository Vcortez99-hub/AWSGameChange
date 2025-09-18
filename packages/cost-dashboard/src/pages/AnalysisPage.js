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
exports.AnalysisPage = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const DatePicker_1 = require("@mui/x-date-pickers/DatePicker");
const LocalizationProvider_1 = require("@mui/x-date-pickers/LocalizationProvider");
const AdapterDateFns_1 = require("@mui/x-date-pickers/AdapterDateFns");
const locale_1 = require("date-fns/locale");
const framer_motion_1 = require("framer-motion");
const react_query_1 = require("@tanstack/react-query");
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
const date_fns_1 = require("date-fns");
const api_1 = require("../services/api");
const AWS_SERVICES = [
    'EC2', 'S3', 'RDS', 'Lambda', 'CloudFront', 'ELB', 'EBS', 'VPC',
    'Route53', 'CloudWatch', 'SNS', 'SQS', 'DynamoDB', 'ElastiCache',
    'Redshift', 'EMR', 'Kinesis', 'API Gateway', 'CloudFormation',
];
const AI_PROVIDERS = [
    { value: 'openai', label: 'OpenAI GPT-4', description: 'Melhor para análises detalhadas' },
    { value: 'anthropic', label: 'Anthropic Claude', description: 'Melhor para recomendações práticas' },
];
const steps = [
    'Selecionar Cliente',
    'Configurar Período',
    'Escolher Serviços',
    'Configurações de IA',
    'Revisar e Executar',
];
const AnalysisPage = () => {
    const queryClient = (0, react_query_1.useQueryClient)();
    const [activeStep, setActiveStep] = (0, react_1.useState)(0);
    const [analysisConfig, setAnalysisConfig] = (0, react_1.useState)({
        dateRange: {
            start: (0, date_fns_1.format)((0, date_fns_1.startOfMonth)(new Date()), 'yyyy-MM-dd'),
            end: (0, date_fns_1.format)((0, date_fns_1.endOfMonth)(new Date()), 'yyyy-MM-dd'),
        },
        services: [],
        includeForecasting: true,
        aiProvider: 'openai',
    });
    const [runningAnalyses, setRunningAnalyses] = (0, react_1.useState)([]);
    const [selectedAnalysis, setSelectedAnalysis] = (0, react_1.useState)(null);
    const [showResults, setShowResults] = (0, react_1.useState)(false);
    const api = new api_1.CostAnalyzerAPI();
    // Fetch clients
    const { data: clients = [], isLoading: loadingClients } = (0, react_query_1.useQuery)({
        queryKey: ['clients'],
        queryFn: api.getClients,
    });
    // Fetch recent analyses
    const { data: recentAnalyses = [], refetch: refetchAnalyses } = (0, react_query_1.useQuery)({
        queryKey: ['analyses'],
        queryFn: () => api.getAnalyses(undefined, 10),
        refetchInterval: 5000, // Refresh every 5 seconds
    });
    // Start analysis mutation
    const startAnalysisMutation = (0, react_query_1.useMutation)({
        mutationFn: api.startAnalysis,
        onSuccess: (data) => {
            setRunningAnalyses(prev => [...prev, data.analysisId]);
            react_hot_toast_1.default.success('Análise iniciada com sucesso!');
            setActiveStep(0);
            setAnalysisConfig({
                dateRange: {
                    start: (0, date_fns_1.format)((0, date_fns_1.startOfMonth)(new Date()), 'yyyy-MM-dd'),
                    end: (0, date_fns_1.format)((0, date_fns_1.endOfMonth)(new Date()), 'yyyy-MM-dd'),
                },
                services: [],
                includeForecasting: true,
                aiProvider: 'openai',
            });
            refetchAnalyses();
        },
        onError: (error) => {
            react_hot_toast_1.default.error(error.response?.data?.message || 'Erro ao iniciar análise');
        },
    });
    // Cancel analysis mutation
    const cancelAnalysisMutation = (0, react_query_1.useMutation)({
        mutationFn: api.cancelAnalysis,
        onSuccess: (_, analysisId) => {
            setRunningAnalyses(prev => prev.filter(id => id !== analysisId));
            react_hot_toast_1.default.success('Análise cancelada');
            refetchAnalyses();
        },
        onError: (error) => {
            react_hot_toast_1.default.error(error.response?.data?.message || 'Erro ao cancelar análise');
        },
    });
    const handleNext = () => {
        setActiveStep(prev => prev + 1);
    };
    const handleBack = () => {
        setActiveStep(prev => prev - 1);
    };
    const handleStartAnalysis = () => {
        if (!analysisConfig.clientId) {
            react_hot_toast_1.default.error('Selecione um cliente');
            return;
        }
        startAnalysisMutation.mutate(analysisConfig);
    };
    const handleCancelAnalysis = (analysisId) => {
        cancelAnalysisMutation.mutate(analysisId);
    };
    const handleServiceToggle = (service) => {
        setAnalysisConfig(prev => ({
            ...prev,
            services: prev.services?.includes(service)
                ? prev.services.filter(s => s !== service)
                : [...(prev.services || []), service],
        }));
    };
    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Selecione o cliente para análise
            </material_1.Typography>
            <material_1.FormControl fullWidth>
              <material_1.InputLabel>Cliente</material_1.InputLabel>
              <material_1.Select value={analysisConfig.clientId || ''} onChange={(e) => setAnalysisConfig(prev => ({ ...prev, clientId: e.target.value }))} disabled={loadingClients}>
                {clients.map((client) => (<material_1.MenuItem key={client.id} value={client.id}>
                    <material_1.Box>
                      <material_1.Typography variant="body1">{client.name}</material_1.Typography>
                      <material_1.Typography variant="caption" color="text.secondary">
                        {client.awsAccountId} - {client.region}
                      </material_1.Typography>
                    </material_1.Box>
                  </material_1.MenuItem>))}
              </material_1.Select>
            </material_1.FormControl>
            {analysisConfig.clientId && (<material_1.Box mt={2}>
                <material_1.Alert severity="info">
                  Cliente selecionado: {clients.find(c => c.id === analysisConfig.clientId)?.name}
                </material_1.Alert>
              </material_1.Box>)}
          </material_1.Box>);
            case 1:
                return (<LocalizationProvider_1.LocalizationProvider dateAdapter={AdapterDateFns_1.AdapterDateFns} adapterLocale={locale_1.ptBR}>
            <material_1.Box>
              <material_1.Typography variant="h6" gutterBottom>
                Configure o período de análise
              </material_1.Typography>
              <material_1.Grid container spacing={2}>
                <material_1.Grid item xs={12} sm={6}>
                  <DatePicker_1.DatePicker label="Data Inicial" value={new Date(analysisConfig.dateRange?.start || '')} onChange={(date) => {
                        if (date) {
                            setAnalysisConfig(prev => ({
                                ...prev,
                                dateRange: {
                                    ...prev.dateRange,
                                    start: (0, date_fns_1.format)(date, 'yyyy-MM-dd'),
                                },
                            }));
                        }
                    }} slotProps={{ textField: { fullWidth: true } }}/>
                </material_1.Grid>
                <material_1.Grid item xs={12} sm={6}>
                  <DatePicker_1.DatePicker label="Data Final" value={new Date(analysisConfig.dateRange?.end || '')} onChange={(date) => {
                        if (date) {
                            setAnalysisConfig(prev => ({
                                ...prev,
                                dateRange: {
                                    ...prev.dateRange,
                                    end: (0, date_fns_1.format)(date, 'yyyy-MM-dd'),
                                },
                            }));
                        }
                    }} slotProps={{ textField: { fullWidth: true } }}/>
                </material_1.Grid>
              </material_1.Grid>
              <material_1.Box mt={2}>
                <material_1.Typography variant="body2" color="text.secondary">
                  Período selecionado: {(0, date_fns_1.format)(new Date(analysisConfig.dateRange?.start || ''), 'dd/MM/yyyy')} até {(0, date_fns_1.format)(new Date(analysisConfig.dateRange?.end || ''), 'dd/MM/yyyy')}
                </material_1.Typography>
              </material_1.Box>
            </material_1.Box>
          </LocalizationProvider_1.LocalizationProvider>);
            case 2:
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Selecione os serviços AWS para análise
            </material_1.Typography>
            <material_1.Typography variant="body2" color="text.secondary" mb={2}>
              Deixe vazio para analisar todos os serviços
            </material_1.Typography>
            <material_1.Box display="flex" flexWrap="wrap" gap={1}>
              {AWS_SERVICES.map((service) => (<material_1.Chip key={service} label={service} onClick={() => handleServiceToggle(service)} color={analysisConfig.services?.includes(service) ? 'primary' : 'default'} variant={analysisConfig.services?.includes(service) ? 'filled' : 'outlined'} clickable/>))}
            </material_1.Box>
            {analysisConfig.services && analysisConfig.services.length > 0 && (<material_1.Box mt={2}>
                <material_1.Alert severity="info">
                  {analysisConfig.services.length} serviços selecionados
                </material_1.Alert>
              </material_1.Box>)}
          </material_1.Box>);
            case 3:
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Configurações de IA
            </material_1.Typography>
            <material_1.Grid container spacing={3}>
              <material_1.Grid item xs={12}>
                <material_1.FormControl fullWidth>
                  <material_1.InputLabel>Provedor de IA</material_1.InputLabel>
                  <material_1.Select value={analysisConfig.aiProvider || 'openai'} onChange={(e) => setAnalysisConfig(prev => ({ ...prev, aiProvider: e.target.value }))}>
                    {AI_PROVIDERS.map((provider) => (<material_1.MenuItem key={provider.value} value={provider.value}>
                        <material_1.Box>
                          <material_1.Typography variant="body1">{provider.label}</material_1.Typography>
                          <material_1.Typography variant="caption" color="text.secondary">
                            {provider.description}
                          </material_1.Typography>
                        </material_1.Box>
                      </material_1.MenuItem>))}
                  </material_1.Select>
                </material_1.FormControl>
              </material_1.Grid>
              <material_1.Grid item xs={12}>
                <material_1.FormControlLabel control={<material_1.Switch checked={analysisConfig.includeForecasting || false} onChange={(e) => setAnalysisConfig(prev => ({ ...prev, includeForecasting: e.target.checked }))}/>} label="Incluir previsão de custos"/>
                <material_1.Typography variant="body2" color="text.secondary">
                  A IA gerará previsões de custos baseadas nos padrões históricos
                </material_1.Typography>
              </material_1.Grid>
            </material_1.Grid>
          </material_1.Box>);
            case 4:
                const selectedClient = clients.find(c => c.id === analysisConfig.clientId);
                return (<material_1.Box>
            <material_1.Typography variant="h6" gutterBottom>
              Revisar configurações
            </material_1.Typography>
            <material_1.Card variant="outlined">
              <material_1.CardContent>
                <material_1.Grid container spacing={2}>
                  <material_1.Grid item xs={12} sm={6}>
                    <material_1.Typography variant="subtitle2" color="text.secondary">
                      Cliente
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {selectedClient?.name}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={12} sm={6}>
                    <material_1.Typography variant="subtitle2" color="text.secondary">
                      Conta AWS
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {selectedClient?.awsAccountId}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={12} sm={6}>
                    <material_1.Typography variant="subtitle2" color="text.secondary">
                      Período
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {(0, date_fns_1.format)(new Date(analysisConfig.dateRange?.start || ''), 'dd/MM/yyyy')} - {(0, date_fns_1.format)(new Date(analysisConfig.dateRange?.end || ''), 'dd/MM/yyyy')}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={12} sm={6}>
                    <material_1.Typography variant="subtitle2" color="text.secondary">
                      Provedor de IA
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {AI_PROVIDERS.find(p => p.value === analysisConfig.aiProvider)?.label}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={12}>
                    <material_1.Typography variant="subtitle2" color="text.secondary">
                      Serviços
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {analysisConfig.services?.length ? `${analysisConfig.services.length} serviços selecionados` : 'Todos os serviços'}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={12}>
                    <material_1.Typography variant="subtitle2" color="text.secondary">
                      Opções
                    </material_1.Typography>
                    <material_1.Typography variant="body1">
                      {analysisConfig.includeForecasting ? 'Com previsão de custos' : 'Sem previsão de custos'}
                    </material_1.Typography>
                  </material_1.Grid>
                </material_1.Grid>
              </material_1.CardContent>
            </material_1.Card>
          </material_1.Box>);
            default:
                return null;
        }
    };
    const getAnalysisStatusColor = (status) => {
        switch (status) {
            case 'completed':
                return 'success';
            case 'failed':
                return 'error';
            case 'processing':
                return 'warning';
            default:
                return 'info';
        }
    };
    const getAnalysisStatusIcon = (status) => {
        switch (status) {
            case 'completed':
                return <icons_material_1.CheckCircle />;
            case 'failed':
                return <icons_material_1.Error />;
            case 'processing':
                return <material_1.CircularProgress size={20}/>;
            default:
                return <icons_material_1.Schedule />;
        }
    };
    return (<material_1.Box p={3}>
      <material_1.Typography variant="h4" component="h1" fontWeight="bold" mb={3}>
        Análise de Custos AWS
      </material_1.Typography>

      <material_1.Grid container spacing={3}>
        {/* Analysis Configuration */}
        <material_1.Grid item xs={12} lg={8}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom>
                Nova Análise
              </material_1.Typography>
              <material_1.Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((label, index) => (<material_1.Step key={label}>
                    <material_1.StepLabel>{label}</material_1.StepLabel>
                    <material_1.StepContent>
                      {getStepContent(index)}
                      <material_1.Box mt={2}>
                        <material_1.Button disabled={index === 0} onClick={handleBack} sx={{ mr: 1 }}>
                          Voltar
                        </material_1.Button>
                        {index === steps.length - 1 ? (<material_1.Button variant="contained" onClick={handleStartAnalysis} disabled={startAnalysisMutation.isPending} startIcon={startAnalysisMutation.isPending ? <material_1.CircularProgress size={20}/> : <icons_material_1.PlayArrow />}>
                            {startAnalysisMutation.isPending ? 'Iniciando...' : 'Iniciar Análise'}
                          </material_1.Button>) : (<material_1.Button variant="contained" onClick={handleNext} disabled={(index === 0 && !analysisConfig.clientId) ||
                    (index === 1 && (!analysisConfig.dateRange?.start || !analysisConfig.dateRange?.end))}>
                            Próximo
                          </material_1.Button>)}
                      </material_1.Box>
                    </material_1.StepContent>
                  </material_1.Step>))}
              </material_1.Stepper>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>

        {/* Recent Analyses */}
        <material_1.Grid item xs={12} lg={4}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <material_1.Typography variant="h6">
                  Análises Recentes
                </material_1.Typography>
                <material_1.IconButton onClick={() => refetchAnalyses()} size="small">
                  <icons_material_1.Refresh />
                </material_1.IconButton>
              </material_1.Box>
              <material_1.List>
                <framer_motion_1.AnimatePresence>
                  {recentAnalyses.map((analysis) => (<framer_motion_1.motion.div key={analysis.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
                      <material_1.ListItem sx={{
                border: 1,
                borderColor: 'grey.200',
                borderRadius: 1,
                mb: 1,
            }}>
                        <material_1.ListItemIcon>
                          {getAnalysisStatusIcon(analysis.status)}
                        </material_1.ListItemIcon>
                        <material_1.ListItemText primary={<material_1.Box display="flex" justifyContent="space-between" alignItems="center">
                              <material_1.Typography variant="subtitle2">
                                {clients.find(c => c.id === analysis.clientId)?.name || 'Cliente não encontrado'}
                              </material_1.Typography>
                              <material_1.Chip label={analysis.status} size="small" color={getAnalysisStatusColor(analysis.status)}/>
                            </material_1.Box>} secondary={<material_1.Box>
                              <material_1.Typography variant="caption" display="block">
                                {(0, api_1.formatDate)(analysis.createdAt)}
                              </material_1.Typography>
                              {analysis.status === 'completed' && (<material_1.Typography variant="caption" color="success.main">
                                  Economia: {(0, api_1.formatCurrency)(analysis.potentialSavings)}
                                </material_1.Typography>)}
                            </material_1.Box>}/>
                        <material_1.Box display="flex" flexDirection="column" gap={0.5}>
                          {analysis.status === 'processing' && runningAnalyses.includes(analysis.id) && (<material_1.IconButton size="small" onClick={() => handleCancelAnalysis(analysis.id)} color="error">
                              <icons_material_1.Stop />
                            </material_1.IconButton>)}
                          {analysis.status === 'completed' && (<material_1.IconButton size="small" onClick={() => {
                    setSelectedAnalysis(analysis.id);
                    setShowResults(true);
                }} color="primary">
                              <icons_material_1.Visibility />
                            </material_1.IconButton>)}
                        </material_1.Box>
                      </material_1.ListItem>
                    </framer_motion_1.motion.div>))}
                </framer_motion_1.AnimatePresence>
              </material_1.List>
              {recentAnalyses.length === 0 && (<material_1.Box textAlign="center" py={3}>
                  <material_1.Typography variant="body2" color="text.secondary">
                    Nenhuma análise encontrada
                  </material_1.Typography>
                </material_1.Box>)}
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>

      {/* Results Dialog */}
      <material_1.Dialog open={showResults} onClose={() => setShowResults(false)} maxWidth="lg" fullWidth>
        <material_1.DialogTitle>
          Resultados da Análise
        </material_1.DialogTitle>
        <material_1.DialogContent>
          {selectedAnalysis && (<material_1.Box>
              <material_1.Typography variant="body1">
                Análise ID: {selectedAnalysis}
              </material_1.Typography>
              {/* Add detailed results here */}
            </material_1.Box>)}
        </material_1.DialogContent>
        <material_1.DialogActions>
          <material_1.Button onClick={() => setShowResults(false)}>
            Fechar
          </material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
};
exports.AnalysisPage = AnalysisPage;
//# sourceMappingURL=AnalysisPage.js.map