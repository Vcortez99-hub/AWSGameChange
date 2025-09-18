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
exports.ClientDetailPage = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const framer_motion_1 = require("framer-motion");
const react_query_1 = require("@tanstack/react-query");
const react_router_dom_1 = require("react-router-dom");
const date_fns_1 = require("date-fns");
const recharts_1 = require("recharts");
const api_1 = require("../services/api");
function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (<div role="tabpanel" hidden={value !== index} id={`client-tabpanel-${index}`} aria-labelledby={`client-tab-${index}`} {...other}>
      {value === index && <material_1.Box sx={{ p: 3 }}>{children}</material_1.Box>}
    </div>);
}
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
const ClientDetailPage = () => {
    const { clientId } = (0, react_router_dom_1.useParams)();
    const navigate = (0, react_router_dom_1.useNavigate)();
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [menuAnchor, setMenuAnchor] = (0, react_1.useState)(null);
    const api = new api_1.CostAnalyzerAPI();
    const { data: client, isLoading, error } = (0, react_query_1.useQuery)({
        queryKey: ['client', clientId],
        queryFn: async () => {
            // Simulação de dados para demonstração
            return {
                id: clientId || 'client_1',
                name: 'João Silva',
                email: 'joao@empresa1.com',
                company: 'Empresa Tech Ltda',
                awsAccountId: '123456789012',
                totalCost: 45678.90,
                potentialSavings: 8234.50,
                lastAnalysis: '2024-01-15T10:30:00Z',
                status: 'active',
                createdAt: '2024-01-01T00:00:00Z',
                region: 'us-east-1',
                monthlyBudget: 50000,
                costTrend: 'increasing',
                services: [
                    { name: 'EC2', cost: 18500, percentage: 40.5 },
                    { name: 'S3', cost: 9200, percentage: 20.1 },
                    { name: 'RDS', cost: 7300, percentage: 16.0 },
                    { name: 'Lambda', cost: 4600, percentage: 10.1 },
                    { name: 'CloudFront', cost: 3200, percentage: 7.0 },
                    { name: 'Outros', cost: 2878, percentage: 6.3 },
                ],
                recommendations: [
                    {
                        id: 'rec_1',
                        title: 'Rightsizing EC2 Instances',
                        description: 'Redimensionar 15 instâncias EC2 subutilizadas',
                        estimatedSavings: 3200,
                        priority: 'high',
                        status: 'pending',
                    },
                    {
                        id: 'rec_2',
                        title: 'S3 Lifecycle Policies',
                        description: 'Implementar políticas de ciclo de vida para 2.3TB de dados',
                        estimatedSavings: 1800,
                        priority: 'medium',
                        status: 'pending',
                    },
                    {
                        id: 'rec_3',
                        title: 'Reserved Instances',
                        description: 'Comprar RIs para instâncias de longa duração',
                        estimatedSavings: 2400,
                        priority: 'high',
                        status: 'implemented',
                    },
                ],
                analyses: [
                    {
                        id: 'analysis_1',
                        date: '2024-01-15T10:30:00Z',
                        status: 'completed',
                        totalCost: 45678.90,
                        savings: 8234.50,
                    },
                    {
                        id: 'analysis_2',
                        date: '2024-01-10T14:20:00Z',
                        status: 'completed',
                        totalCost: 43210.50,
                        savings: 7890.25,
                    },
                    {
                        id: 'analysis_3',
                        date: '2024-01-05T09:15:00Z',
                        status: 'completed',
                        totalCost: 41567.80,
                        savings: 7234.60,
                    },
                ],
            };
        },
        enabled: !!clientId,
    });
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const handleMenuClick = (event) => {
        setMenuAnchor(event.currentTarget);
    };
    const handleMenuClose = () => {
        setMenuAnchor(null);
    };
    const handleBack = () => {
        navigate('/clients');
    };
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'USD',
        }).format(value);
    };
    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return 'error';
            case 'medium': return 'warning';
            case 'low': return 'info';
            default: return 'default';
        }
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'implemented': return 'success';
            case 'pending': return 'warning';
            case 'dismissed': return 'default';
            default: return 'default';
        }
    };
    const getTrendIcon = (trend) => {
        switch (trend) {
            case 'increasing': return <icons_material_1.TrendingUp color="error"/>;
            case 'decreasing': return <icons_material_1.TrendingUp sx={{ transform: 'rotate(180deg)' }} color="success"/>;
            case 'stable': return <icons_material_1.Speed color="info"/>;
            default: return <icons_material_1.Speed />;
        }
    };
    if (isLoading) {
        return (<material_1.Box p={3}>
        <material_1.LinearProgress />
        <material_1.Typography variant="h6" sx={{ mt: 2 }}>
          Carregando detalhes do cliente...
        </material_1.Typography>
      </material_1.Box>);
    }
    if (error || !client) {
        return (<material_1.Box p={3}>
        <material_1.Alert severity="error">
          Erro ao carregar detalhes do cliente
        </material_1.Alert>
      </material_1.Box>);
    }
    const budgetUsagePercentage = (client.totalCost / client.monthlyBudget) * 100;
    return (<material_1.Box p={3}>
      <material_1.Box display="flex" alignItems="center" mb={3}>
        <material_1.IconButton onClick={handleBack} sx={{ mr: 2 }}>
          <icons_material_1.ArrowBack />
        </material_1.IconButton>
        <material_1.Box flexGrow={1}>
          <material_1.Typography variant="h4" gutterBottom>
            {client.name}
          </material_1.Typography>
          <material_1.Typography variant="subtitle1" color="text.secondary">
            {client.company}
          </material_1.Typography>
        </material_1.Box>
        <material_1.IconButton onClick={handleMenuClick}>
          <icons_material_1.MoreVert />
        </material_1.IconButton>
      </material_1.Box>

      <material_1.Grid container spacing={3} mb={3}>
        <material_1.Grid item xs={12} md={3}>
          <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <material_1.Card>
              <material_1.CardContent sx={{ textAlign: 'center' }}>
                <material_1.Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}>
                  <icons_material_1.Business sx={{ fontSize: 40 }}/>
                </material_1.Avatar>
                <material_1.Typography variant="h6" gutterBottom>
                  {client.name}
                </material_1.Typography>
                <material_1.Chip label={client.status === 'active' ? 'Ativo' : 'Inativo'} color={client.status === 'active' ? 'success' : 'default'} sx={{ mb: 2 }}/>
                <material_1.Typography variant="body2" color="text.secondary" gutterBottom>
                  {client.email}
                </material_1.Typography>
                <material_1.Typography variant="body2" color="text.secondary">
                  Conta AWS: {client.awsAccountId}
                </material_1.Typography>
              </material_1.CardContent>
            </material_1.Card>
          </framer_motion_1.motion.div>
        </material_1.Grid>

        <material_1.Grid item xs={12} md={9}>
          <material_1.Grid container spacing={3}>
            <material_1.Grid item xs={12} sm={6} md={3}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Box display="flex" alignItems="center" mb={1}>
                    <icons_material_1.AttachMoney color="primary"/>
                    <material_1.Typography variant="h6" sx={{ ml: 1 }}>
                      {formatCurrency(client.totalCost)}
                    </material_1.Typography>
                  </material_1.Box>
                  <material_1.Typography variant="body2" color="text.secondary">
                    Custo Total
                  </material_1.Typography>
                  <material_1.Box display="flex" alignItems="center" mt={1}>
                    {getTrendIcon(client.costTrend)}
                    <material_1.Typography variant="caption" sx={{ ml: 0.5 }}>
                      {client.costTrend === 'increasing' ? 'Aumentando' :
            client.costTrend === 'decreasing' ? 'Diminuindo' : 'Estável'}
                    </material_1.Typography>
                  </material_1.Box>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>

            <material_1.Grid item xs={12} sm={6} md={3}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Box display="flex" alignItems="center" mb={1}>
                    <icons_material_1.TrendingUp color="success"/>
                    <material_1.Typography variant="h6" sx={{ ml: 1 }}>
                      {formatCurrency(client.potentialSavings)}
                    </material_1.Typography>
                  </material_1.Box>
                  <material_1.Typography variant="body2" color="text.secondary">
                    Economia Potencial
                  </material_1.Typography>
                  <material_1.Typography variant="caption" color="success.main">
                    {((client.potentialSavings / client.totalCost) * 100).toFixed(1)}% do total
                  </material_1.Typography>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>

            <material_1.Grid item xs={12} sm={6} md={3}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Box display="flex" alignItems="center" mb={1}>
                    <icons_material_1.AccountBalance color="info"/>
                    <material_1.Typography variant="h6" sx={{ ml: 1 }}>
                      {formatCurrency(client.monthlyBudget)}
                    </material_1.Typography>
                  </material_1.Box>
                  <material_1.Typography variant="body2" color="text.secondary">
                    Orçamento Mensal
                  </material_1.Typography>
                  <material_1.LinearProgress variant="determinate" value={Math.min(budgetUsagePercentage, 100)} color={budgetUsagePercentage > 90 ? 'error' : budgetUsagePercentage > 75 ? 'warning' : 'success'} sx={{ mt: 1 }}/>
                  <material_1.Typography variant="caption">
                    {budgetUsagePercentage.toFixed(1)}% utilizado
                  </material_1.Typography>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>

            <material_1.Grid item xs={12} sm={6} md={3}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Box display="flex" alignItems="center" mb={1}>
                    <icons_material_1.Schedule color="action"/>
                    <material_1.Typography variant="body1" sx={{ ml: 1 }}>
                      Última Análise
                    </material_1.Typography>
                  </material_1.Box>
                  <material_1.Typography variant="body2" color="text.secondary">
                    {(0, date_fns_1.format)(new Date(client.lastAnalysis), 'dd/MM/yyyy HH:mm')}
                  </material_1.Typography>
                  <material_1.Button size="small" sx={{ mt: 1 }}>
                    Nova Análise
                  </material_1.Button>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>
          </material_1.Grid>
        </material_1.Grid>
      </material_1.Grid>

      <material_1.Paper sx={{ mb: 3 }}>
        <material_1.Tabs value={tabValue} onChange={handleTabChange} aria-label="client detail tabs">
          <material_1.Tab label="Visão Geral"/>
          <material_1.Tab label="Serviços"/>
          <material_1.Tab label="Recomendações"/>
          <material_1.Tab label="Histórico"/>
        </material_1.Tabs>
      </material_1.Paper>

      <TabPanel value={tabValue} index={0}>
        <material_1.Grid container spacing={3}>
          <material_1.Grid item xs={12} md={8}>
            <material_1.Card>
              <material_1.CardContent>
                <material_1.Typography variant="h6" gutterBottom>
                  Distribuição de Custos por Serviço
                </material_1.Typography>
                <recharts_1.ResponsiveContainer width="100%" height={300}>
                  <recharts_1.PieChart>
                    <recharts_1.Pie data={client.services} cx="50%" cy="50%" labelLine={false} label={({ name, percentage }) => `${name} ${percentage}%`} outerRadius={80} fill="#8884d8" dataKey="cost">
                      {client.services.map((entry, index) => (<recharts_1.Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]}/>))}
                    </recharts_1.Pie>
                    <recharts_1.Tooltip formatter={(value) => formatCurrency(Number(value))}/>
                  </recharts_1.PieChart>
                </recharts_1.ResponsiveContainer>
              </material_1.CardContent>
            </material_1.Card>
          </material_1.Grid>

          <material_1.Grid item xs={12} md={4}>
            <material_1.Card>
              <material_1.CardContent>
                <material_1.Typography variant="h6" gutterBottom>
                  Informações da Conta
                </material_1.Typography>
                <material_1.List>
                  <material_1.ListItem>
                    <material_1.ListItemIcon>
                      <icons_material_1.CloudQueue />
                    </material_1.ListItemIcon>
                    <material_1.ListItemText primary="Região Principal" secondary={client.region}/>
                  </material_1.ListItem>
                  <material_1.ListItem>
                    <material_1.ListItemIcon>
                      <icons_material_1.Business />
                    </material_1.ListItemIcon>
                    <material_1.ListItemText primary="Empresa" secondary={client.company}/>
                  </material_1.ListItem>
                  <material_1.ListItem>
                    <material_1.ListItemIcon>
                      <icons_material_1.Schedule />
                    </material_1.ListItemIcon>
                    <material_1.ListItemText primary="Cliente desde" secondary={(0, date_fns_1.format)(new Date(client.createdAt), 'dd/MM/yyyy')}/>
                  </material_1.ListItem>
                </material_1.List>
              </material_1.CardContent>
            </material_1.Card>
          </material_1.Grid>
        </material_1.Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <material_1.Grid container spacing={3}>
          {client.services.map((service, index) => (<material_1.Grid item xs={12} sm={6} md={4} key={service.name}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Typography variant="h6" gutterBottom>
                    {service.name}
                  </material_1.Typography>
                  <material_1.Typography variant="h4" color="primary" gutterBottom>
                    {formatCurrency(service.cost)}
                  </material_1.Typography>
                  <material_1.Typography variant="body2" color="text.secondary">
                    {service.percentage}% do total
                  </material_1.Typography>
                  <material_1.LinearProgress variant="determinate" value={service.percentage} sx={{ mt: 1 }}/>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>))}
        </material_1.Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <material_1.Grid container spacing={3}>
          {client.recommendations.map((recommendation) => (<material_1.Grid item xs={12} key={recommendation.id}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Box display="flex" justifyContent="between" alignItems="flex-start" mb={2}>
                    <material_1.Box flexGrow={1}>
                      <material_1.Typography variant="h6" gutterBottom>
                        {recommendation.title}
                      </material_1.Typography>
                      <material_1.Typography variant="body2" color="text.secondary" paragraph>
                        {recommendation.description}
                      </material_1.Typography>
                    </material_1.Box>
                    <material_1.Box display="flex" gap={1}>
                      <material_1.Chip label={recommendation.priority} color={getPriorityColor(recommendation.priority)} size="small"/>
                      <material_1.Chip label={recommendation.status} color={getStatusColor(recommendation.status)} size="small"/>
                    </material_1.Box>
                  </material_1.Box>
                  <material_1.Box display="flex" justifyContent="between" alignItems="center">
                    <material_1.Typography variant="h6" color="success.main">
                      Economia: {formatCurrency(recommendation.estimatedSavings)}
                    </material_1.Typography>
                    <material_1.Box>
                      <material_1.Button variant="outlined" size="small" sx={{ mr: 1 }}>
                        Ver Detalhes
                      </material_1.Button>
                      {recommendation.status === 'pending' && (<material_1.Button variant="contained" size="small">
                          Implementar
                        </material_1.Button>)}
                    </material_1.Box>
                  </material_1.Box>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>))}
        </material_1.Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <material_1.Card>
          <material_1.CardContent>
            <material_1.Typography variant="h6" gutterBottom>
              Histórico de Análises
            </material_1.Typography>
            <material_1.List>
              {client.analyses.map((analysis) => (<material_1.ListItem key={analysis.id}>
                  <material_1.ListItemIcon>
                    <icons_material_1.Assessment />
                  </material_1.ListItemIcon>
                  <material_1.ListItemText primary={`Análise de ${(0, date_fns_1.format)(new Date(analysis.date), 'dd/MM/yyyy HH:mm')}`} secondary={<material_1.Box>
                        <material_1.Typography variant="body2" component="span">
                          Custo Total: {formatCurrency(analysis.totalCost)} | 
                          Economia Identificada: {formatCurrency(analysis.savings)}
                        </material_1.Typography>
                      </material_1.Box>}/>
                  <material_1.Chip label={analysis.status} color="success" size="small"/>
                </material_1.ListItem>))}
            </material_1.List>
          </material_1.CardContent>
        </material_1.Card>
      </TabPanel>

      <material_1.Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
        <material_1.MenuItem onClick={handleMenuClose}>
          <icons_material_1.Edit sx={{ mr: 1 }}/>
          Editar Cliente
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose}>
          <icons_material_1.Assessment sx={{ mr: 1 }}/>
          Nova Análise
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose}>
          <icons_material_1.Refresh sx={{ mr: 1 }}/>
          Atualizar Dados
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <icons_material_1.Delete sx={{ mr: 1 }}/>
          Excluir Cliente
        </material_1.MenuItem>
      </material_1.Menu>
    </material_1.Box>);
};
exports.ClientDetailPage = ClientDetailPage;
exports.default = exports.ClientDetailPage;
//# sourceMappingURL=ClientDetailPage.js.map