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
exports.default = MCPToolsPanel;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const DatePicker_1 = require("@mui/x-date-pickers/DatePicker");
const LocalizationProvider_1 = require("@mui/x-date-pickers/LocalizationProvider");
const AdapterDateFns_1 = require("@mui/x-date-pickers/AdapterDateFns");
const locale_1 = require("date-fns/locale");
const MCP_TOOLS = [
    {
        id: 'get_cost_and_usage',
        name: 'Análise de Custos e Uso',
        description: 'Obter dados detalhados de custos e uso da AWS por período',
        category: 'cost',
        icon: <icons_material_1.AttachMoney />,
        parameters: [
            {
                name: 'startDate',
                type: 'date',
                required: true,
                description: 'Data de início da análise',
            },
            {
                name: 'endDate',
                type: 'date',
                required: true,
                description: 'Data de fim da análise',
            },
            {
                name: 'granularity',
                type: 'select',
                required: true,
                options: ['DAILY', 'MONTHLY'],
                description: 'Granularidade dos dados',
            },
        ],
    },
    {
        id: 'get_usage_metrics',
        name: 'Métricas de Uso CloudWatch',
        description: 'Coletar métricas de uso de recursos via CloudWatch',
        category: 'monitoring',
        icon: <icons_material_1.CloudWatch />,
        parameters: [
            {
                name: 'metricName',
                type: 'select',
                required: true,
                options: ['CPUUtilization', 'NetworkIn', 'NetworkOut', 'DiskReadOps', 'DiskWriteOps'],
                description: 'Nome da métrica',
            },
            {
                name: 'namespace',
                type: 'select',
                required: true,
                options: ['AWS/EC2', 'AWS/RDS', 'AWS/Lambda', 'AWS/S3'],
                description: 'Namespace da métrica',
            },
            {
                name: 'startTime',
                type: 'date',
                required: true,
                description: 'Início do período',
            },
            {
                name: 'endTime',
                type: 'date',
                required: true,
                description: 'Fim do período',
            },
        ],
    },
    {
        id: 'get_resource_inventory',
        name: 'Inventário de Recursos',
        description: 'Listar todos os recursos AWS da conta',
        category: 'compute',
        icon: <icons_material_1.Computer />,
        parameters: [
            {
                name: 'resourceType',
                type: 'select',
                required: false,
                options: ['EC2', 'RDS', 'S3', 'Lambda', 'All'],
                description: 'Tipo de recurso (opcional)',
            },
        ],
    },
    {
        id: 'get_reservation_recommendations',
        name: 'Recomendações de Reserved Instances',
        description: 'Obter recomendações para otimização de custos com RIs',
        category: 'cost',
        icon: <icons_material_1.AttachMoney />,
        parameters: [
            {
                name: 'service',
                type: 'select',
                required: true,
                options: ['EC2-Instance', 'RDS', 'ElastiCache', 'Redshift'],
                description: 'Serviço AWS',
            },
            {
                name: 'lookbackPeriodInDays',
                type: 'select',
                required: true,
                options: ['7', '30', '60'],
                description: 'Período de análise (dias)',
            },
        ],
    },
    {
        id: 'get_rightsizing_recommendations',
        name: 'Recomendações de Right Sizing',
        description: 'Identificar recursos subutilizados para otimização',
        category: 'compute',
        icon: <icons_material_1.Computer />,
        parameters: [
            {
                name: 'service',
                type: 'select',
                required: true,
                options: ['EC2-Instance', 'RDS'],
                description: 'Serviço para análise',
            },
        ],
    },
];
const getCategoryColor = (category) => {
    switch (category) {
        case 'cost': return 'success';
        case 'monitoring': return 'primary';
        case 'storage': return 'warning';
        case 'compute': return 'info';
        case 'database': return 'secondary';
        case 'serverless': return 'error';
        default: return 'default';
    }
};
const getCategoryLabel = (category) => {
    switch (category) {
        case 'cost': return 'Custos';
        case 'monitoring': return 'Monitoramento';
        case 'storage': return 'Armazenamento';
        case 'compute': return 'Computação';
        case 'database': return 'Banco de Dados';
        case 'serverless': return 'Serverless';
        default: return 'Outros';
    }
};
function MCPToolsPanel({ isConnected, onExecuteTool }) {
    const [selectedTool, setSelectedTool] = (0, react_1.useState)(null);
    const [parameters, setParameters] = (0, react_1.useState)({});
    const [isExecuting, setIsExecuting] = (0, react_1.useState)(false);
    const [executionResult, setExecutionResult] = (0, react_1.useState)(null);
    const [executionError, setExecutionError] = (0, react_1.useState)(null);
    const handleToolSelect = (tool) => {
        setSelectedTool(tool);
        setParameters({});
        setExecutionResult(null);
        setExecutionError(null);
    };
    const handleParameterChange = (paramName, value) => {
        setParameters(prev => ({
            ...prev,
            [paramName]: value,
        }));
    };
    const handleExecute = async () => {
        if (!selectedTool)
            return;
        setIsExecuting(true);
        setExecutionError(null);
        try {
            const result = await onExecuteTool(selectedTool.id, parameters);
            setExecutionResult(result);
        }
        catch (error) {
            setExecutionError(error instanceof icons_material_1.Error ? error.message : 'Erro desconhecido');
        }
        finally {
            setIsExecuting(false);
        }
    };
    const handleClose = () => {
        setSelectedTool(null);
        setParameters({});
        setExecutionResult(null);
        setExecutionError(null);
    };
    const isFormValid = () => {
        if (!selectedTool)
            return false;
        const requiredParams = selectedTool.parameters?.filter(p => p.required) || [];
        return requiredParams.every(param => parameters[param.name] !== undefined && parameters[param.name] !== '');
    };
    const groupedTools = MCP_TOOLS.reduce((acc, tool) => {
        if (!acc[tool.category]) {
            acc[tool.category] = [];
        }
        acc[tool.category].push(tool);
        return acc;
    }, {});
    if (!isConnected) {
        return (<material_1.Alert severity="warning" sx={{ m: 2 }}>
        <material_1.Typography variant="h6" gutterBottom>
          MCP não conectado
        </material_1.Typography>
        <material_1.Typography>
          Conecte-se ao MCP Server para acessar as ferramentas AWS.
        </material_1.Typography>
      </material_1.Alert>);
    }
    return (<LocalizationProvider_1.LocalizationProvider dateAdapter={AdapterDateFns_1.AdapterDateFns} adapterLocale={locale_1.ptBR}>
      <material_1.Box sx={{ p: 2 }}>
        <material_1.Typography variant="h5" gutterBottom>
          Ferramentas AWS via MCP
        </material_1.Typography>
        <material_1.Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Execute análises automatizadas da sua infraestrutura AWS usando Model Context Protocol
        </material_1.Typography>

        {Object.entries(groupedTools).map(([category, tools]) => (<material_1.Accordion key={category} defaultExpanded>
            <material_1.AccordionSummary expandIcon={<icons_material_1.ExpandMore />}>
              <material_1.Box display="flex" alignItems="center" gap={1}>
                <material_1.Chip label={getCategoryLabel(category)} color={getCategoryColor(category)} size="small"/>
                <material_1.Typography variant="h6">
                  {tools.length} ferramenta{tools.length > 1 ? 's' : ''}
                </material_1.Typography>
              </material_1.Box>
            </material_1.AccordionSummary>
            <material_1.AccordionDetails>
              <material_1.Grid container spacing={2}>
                {tools.map((tool) => (<material_1.Grid item xs={12} md={6} lg={4} key={tool.id}>
                    <material_1.Card sx={{
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: 4,
                    },
                }} onClick={() => handleToolSelect(tool)}>
                      <material_1.CardContent>
                        <material_1.Box display="flex" alignItems="center" gap={1} mb={1}>
                          {tool.icon}
                          <material_1.Typography variant="h6" component="div">
                            {tool.name}
                          </material_1.Typography>
                        </material_1.Box>
                        <material_1.Typography variant="body2" color="text.secondary">
                          {tool.description}
                        </material_1.Typography>
                        <material_1.Box mt={2}>
                          <material_1.Button variant="outlined" startIcon={<icons_material_1.PlayArrow />} size="small" fullWidth>
                            Executar
                          </material_1.Button>
                        </material_1.Box>
                      </material_1.CardContent>
                    </material_1.Card>
                  </material_1.Grid>))}
              </material_1.Grid>
            </material_1.AccordionDetails>
          </material_1.Accordion>))}

        {/* Dialog para execução de ferramenta */}
        <material_1.Dialog open={!!selectedTool} onClose={handleClose} maxWidth="md" fullWidth PaperProps={{
            sx: { borderRadius: 2 }
        }}>
          {selectedTool && (<>
              <material_1.DialogTitle>
                <material_1.Box display="flex" alignItems="center" gap={1}>
                  {selectedTool.icon}
                  <material_1.Typography variant="h6">
                    {selectedTool.name}
                  </material_1.Typography>
                </material_1.Box>
                <material_1.Typography variant="body2" color="text.secondary">
                  {selectedTool.description}
                </material_1.Typography>
              </material_1.DialogTitle>

              <material_1.DialogContent>
                <material_1.Stack spacing={3} sx={{ mt: 1 }}>
                  {/* Parâmetros */}
                  {selectedTool.parameters?.map((param) => (<material_1.Box key={param.name}>
                      {param.type === 'select' ? (<material_1.FormControl fullWidth required={param.required}>
                          <material_1.InputLabel>{param.description}</material_1.InputLabel>
                          <material_1.Select value={parameters[param.name] || ''} onChange={(e) => handleParameterChange(param.name, e.target.value)} label={param.description}>
                            {param.options?.map((option) => (<material_1.MenuItem key={option} value={option}>
                                {option}
                              </material_1.MenuItem>))}
                          </material_1.Select>
                        </material_1.FormControl>) : param.type === 'date' ? (<DatePicker_1.DatePicker label={param.description} value={parameters[param.name] || null} onChange={(date) => handleParameterChange(param.name, date)} slotProps={{
                        textField: {
                            fullWidth: true,
                            required: param.required,
                        },
                    }}/>) : (<material_1.TextField label={param.description} value={parameters[param.name] || ''} onChange={(e) => handleParameterChange(param.name, e.target.value)} fullWidth required={param.required} type={param.type === 'number' ? 'number' : 'text'}/>)}
                    </material_1.Box>))}

                  {/* Resultado da execução */}
                  {executionResult && (<material_1.Alert severity="success" icon={<icons_material_1.CheckCircle />}>
                      <material_1.Typography variant="subtitle2" gutterBottom>
                        Execução concluída com sucesso!
                      </material_1.Typography>
                      <material_1.Box component="pre" sx={{
                    fontSize: '0.75rem',
                    maxHeight: 200,
                    overflow: 'auto',
                    bgcolor: 'grey.50',
                    p: 1,
                    borderRadius: 1,
                    mt: 1,
                }}>
                        {JSON.stringify(executionResult, null, 2)}
                      </material_1.Box>
                    </material_1.Alert>)}

                  {/* Erro de execução */}
                  {executionError && (<material_1.Alert severity="error" icon={<icons_material_1.Error />}>
                      <material_1.Typography variant="subtitle2" gutterBottom>
                        Erro na execução
                      </material_1.Typography>
                      <material_1.Typography variant="body2">
                        {executionError}
                      </material_1.Typography>
                    </material_1.Alert>)}
                </material_1.Stack>
              </material_1.DialogContent>

              <material_1.DialogActions>
                <material_1.Button onClick={handleClose}>
                  Fechar
                </material_1.Button>
                <material_1.Button onClick={handleExecute} variant="contained" disabled={!isFormValid() || isExecuting} startIcon={isExecuting ? <material_1.CircularProgress size={16}/> : <icons_material_1.PlayArrow />}>
                  {isExecuting ? 'Executando...' : 'Executar'}
                </material_1.Button>
              </material_1.DialogActions>
            </>)}
        </material_1.Dialog>
      </material_1.Box>
    </LocalizationProvider_1.LocalizationProvider>);
}
//# sourceMappingURL=MCPToolsPanel.js.map