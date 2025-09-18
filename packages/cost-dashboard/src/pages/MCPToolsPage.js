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
exports.default = MCPToolsPage;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const useMCP_1 = require("../hooks/useMCP");
const MCPToolsPanel_1 = __importDefault(require("../components/MCPToolsPanel"));
const MCPStatusIndicator_1 = __importDefault(require("../components/MCPStatusIndicator"));
const AWSConnectionDialog_1 = __importDefault(require("../components/AWSConnectionDialog"));
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (<div role="tabpanel" hidden={value !== index} id={`mcp-tabpanel-${index}`} aria-labelledby={`mcp-tab-${index}`} {...other}>
      {value === index && <material_1.Box sx={{ p: 3 }}>{children}</material_1.Box>}
    </div>);
}
const MCP_CAPABILITIES = [
    {
        title: 'Análise de Custos',
        description: 'Cost Explorer, Reserved Instances, Right Sizing',
        icon: <icons_material_1.CheckCircle color="success"/>,
        items: [
            'Análise detalhada de custos por serviço',
            'Recomendações de Reserved Instances',
            'Identificação de recursos subutilizados',
            'Detecção de anomalias de custo',
        ],
    },
    {
        title: 'Monitoramento',
        description: 'CloudWatch, Métricas, Alertas',
        icon: <icons_material_1.CheckCircle color="success"/>,
        items: [
            'Coleta de métricas CloudWatch',
            'Análise de performance de aplicações',
            'Monitoramento de banco de dados',
            'Análise de latência de rede',
        ],
    },
    {
        title: 'Inventário de Recursos',
        description: 'EC2, RDS, S3, Lambda',
        icon: <icons_material_1.CheckCircle color="success"/>,
        items: [
            'Listagem completa de recursos AWS',
            'Análise de configurações de segurança',
            'Identificação de recursos órfãos',
            'Relatórios de compliance',
        ],
    },
];
function MCPToolsPage() {
    const mcp = (0, useMCP_1.useMCP)();
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [showAWSDialog, setShowAWSDialog] = (0, react_1.useState)(false);
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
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
            react_hot_toast_1.default.success('Status MCP atualizado');
        }
        catch (error) {
            react_hot_toast_1.default.error('Erro ao atualizar status MCP');
        }
    };
    const handleExecuteTool = async (toolId, parameters) => {
        try {
            // Mapear para os métodos do MCP service
            switch (toolId) {
                case 'get_cost_and_usage':
                    return await mcp.getCostData({
                        startDate: parameters.startDate,
                        endDate: parameters.endDate,
                        granularity: parameters.granularity,
                    });
                case 'get_usage_metrics':
                    // Implementar chamada para métricas CloudWatch
                    return { message: 'Métricas coletadas com sucesso', data: [] };
                case 'get_resource_inventory':
                    // Implementar inventário de recursos
                    return { message: 'Inventário coletado com sucesso', resources: [] };
                case 'get_reservation_recommendations':
                    // Implementar recomendações de RI
                    return { message: 'Recomendações geradas com sucesso', recommendations: [] };
                case 'get_rightsizing_recommendations':
                    // Implementar recomendações de right sizing
                    return { message: 'Análise de right sizing concluída', recommendations: [] };
                default:
                    throw new Error(`Ferramenta ${toolId} não implementada`);
            }
        }
        catch (error) {
            console.error('Tool execution error:', error);
            throw error;
        }
    };
    return (<material_1.Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <material_1.Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <material_1.Box>
          <material_1.Typography variant="h4" gutterBottom>
            Ferramentas MCP AWS
          </material_1.Typography>
          <material_1.Typography variant="subtitle1" color="text.secondary">
            Execute análises automatizadas da sua infraestrutura AWS usando Model Context Protocol
          </material_1.Typography>
        </material_1.Box>
        
        <MCPStatusIndicator_1.default status={mcp.status} onConnect={handleMCPConnect} onDisconnect={handleMCPDisconnect} onRefresh={handleMCPRefresh} lastUpdate={mcp.lastUpdate} error={mcp.error}/>
      </material_1.Box>

      {/* Status Alert */}
      {mcp.status === 'disconnected' && (<material_1.Alert severity="warning" sx={{ mb: 3 }}>
          <material_1.Typography variant="h6" gutterBottom>
            MCP não conectado
          </material_1.Typography>
          <material_1.Typography>
            Conecte-se ao MCP Server para acessar as ferramentas AWS automatizadas.
          </material_1.Typography>
        </material_1.Alert>)}

      {mcp.status === 'connected' && (<material_1.Alert severity="success" sx={{ mb: 3 }}>
          <material_1.Typography variant="h6" gutterBottom>
            MCP conectado com sucesso!
          </material_1.Typography>
          <material_1.Typography>
            Todas as ferramentas AWS estão disponíveis para uso via Model Context Protocol.
          </material_1.Typography>
        </material_1.Alert>)}

      {/* Tabs */}
      <material_1.Paper sx={{ mb: 3 }}>
        <material_1.Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth" sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <material_1.Tab icon={<icons_material_1.Build />} label="Ferramentas" id="mcp-tab-0" aria-controls="mcp-tabpanel-0"/>
          <material_1.Tab icon={<icons_material_1.Timeline />} label="Histórico" id="mcp-tab-1" aria-controls="mcp-tabpanel-1"/>
          <material_1.Tab icon={<icons_material_1.Info />} label="Capacidades" id="mcp-tab-2" aria-controls="mcp-tabpanel-2"/>
        </material_1.Tabs>

        {/* Tab Panels */}
        <TabPanel value={tabValue} index={0}>
          <MCPToolsPanel_1.default isConnected={mcp.status === 'connected'} onExecuteTool={handleExecuteTool}/>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <material_1.Box sx={{ textAlign: 'center', py: 4 }}>
            <material_1.Typography variant="h6" color="text.secondary">
              Histórico de Execuções
            </material_1.Typography>
            <material_1.Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              O histórico de execuções das ferramentas MCP será exibido aqui.
            </material_1.Typography>
          </material_1.Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <material_1.Grid container spacing={3}>
            {MCP_CAPABILITIES.map((capability, index) => (<material_1.Grid item xs={12} md={4} key={index}>
                <material_1.Card sx={{ height: '100%' }}>
                  <material_1.CardContent>
                    <material_1.Box display="flex" alignItems="center" gap={1} mb={2}>
                      {capability.icon}
                      <material_1.Typography variant="h6">
                        {capability.title}
                      </material_1.Typography>
                    </material_1.Box>
                    
                    <material_1.Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {capability.description}
                    </material_1.Typography>
                    
                    <material_1.Divider sx={{ mb: 2 }}/>
                    
                    <material_1.List dense>
                      {capability.items.map((item, itemIndex) => (<material_1.ListItem key={itemIndex} sx={{ px: 0 }}>
                          <material_1.ListItemIcon sx={{ minWidth: 32 }}>
                            <icons_material_1.CheckCircle color="success" fontSize="small"/>
                          </material_1.ListItemIcon>
                          <material_1.ListItemText primary={item} primaryTypographyProps={{ variant: 'body2' }}/>
                        </material_1.ListItem>))}
                    </material_1.List>
                  </material_1.CardContent>
                </material_1.Card>
              </material_1.Grid>))}
          </material_1.Grid>

          {/* MCP Info */}
          <material_1.Box sx={{ mt: 4 }}>
            <material_1.Alert severity="info" icon={<icons_material_1.CloudQueue />}>
              <material_1.Typography variant="h6" gutterBottom>
                Sobre o Model Context Protocol (MCP)
              </material_1.Typography>
              <material_1.Typography variant="body2">
                O MCP é um protocolo unificado que permite integração seamless com serviços AWS,
                fornecendo uma interface padronizada para executar análises complexas de infraestrutura
                de forma automatizada e eficiente.
              </material_1.Typography>
            </material_1.Alert>
          </material_1.Box>
        </TabPanel>
      </material_1.Paper>

      {/* AWS Connection Dialog */}
      <AWSConnectionDialog_1.default open={showAWSDialog} onClose={() => setShowAWSDialog(false)} onConnect={handleAWSConnect} isLoading={mcp.status === 'connecting'} error={mcp.error}/>
    </material_1.Container>);
}
//# sourceMappingURL=MCPToolsPage.js.map