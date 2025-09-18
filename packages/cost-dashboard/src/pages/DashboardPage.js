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
exports.DashboardPage = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const framer_motion_1 = require("framer-motion");
const react_query_1 = require("@tanstack/react-query");
const recharts_1 = require("recharts");
const numeral_1 = __importDefault(require("numeral"));
const date_fns_1 = require("date-fns");
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
const MetricCard_1 = require("../components/Dashboard/MetricCard");
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
const DashboardPage = () => {
    const [refreshing, setRefreshing] = (0, react_1.useState)(false);
    const [menuAnchor, setMenuAnchor] = (0, react_1.useState)(null);
    const [dateRange, setDateRange] = (0, react_1.useState)({
        start: (0, date_fns_1.format)((0, date_fns_1.startOfMonth)(new Date()), 'yyyy-MM-dd'),
        end: (0, date_fns_1.format)((0, date_fns_1.endOfMonth)(new Date()), 'yyyy-MM-dd'),
    });
    const { data: dashboardData, isLoading, error, refetch, } = (0, react_query_1.useQuery)({
        queryKey: ['dashboard', dateRange],
        queryFn: async () => {
            // Simulate API call - replace with actual API
            await new Promise(resolve => setTimeout(resolve, 1000));
            return {
                totalCost: 45678.90,
                costTrend: 'increasing',
                potentialSavings: 8234.50,
                activeClients: 12,
                runningAnalyses: 3,
                recentAnalyses: [
                    {
                        id: 'analysis_1',
                        clientName: 'Empresa ABC',
                        status: 'completed',
                        totalCost: 12345.67,
                        potentialSavings: 2456.78,
                        completedAt: '2024-01-15T10:30:00Z',
                    },
                    {
                        id: 'analysis_2',
                        clientName: 'Startup XYZ',
                        status: 'completed',
                        totalCost: 8901.23,
                        potentialSavings: 1234.56,
                        completedAt: '2024-01-14T15:45:00Z',
                    },
                ],
                costTrendData: Array.from({ length: 30 }, (_, i) => ({
                    date: (0, date_fns_1.format)((0, date_fns_1.subDays)(new Date(), 29 - i), 'MM/dd'),
                    cost: Math.random() * 2000 + 1000,
                    forecast: i > 25 ? Math.random() * 2200 + 1100 : undefined,
                })),
                serviceBreakdown: [
                    { name: 'EC2', cost: 18500, percentage: 40.5, color: COLORS[0] },
                    { name: 'S3', cost: 9200, percentage: 20.1, color: COLORS[1] },
                    { name: 'RDS', cost: 7300, percentage: 16.0, color: COLORS[2] },
                    { name: 'Lambda', cost: 4600, percentage: 10.1, color: COLORS[3] },
                    { name: 'CloudFront', cost: 3200, percentage: 7.0, color: COLORS[4] },
                    { name: 'Outros', cost: 2878, percentage: 6.3, color: COLORS[5] },
                ],
                topRecommendations: [
                    {
                        id: 'rec_1',
                        title: 'Rightsizing EC2 Instances',
                        description: 'Redimensionar 15 instâncias EC2 subutilizadas',
                        estimatedSavings: 3200,
                        priority: 'high',
                        type: 'cost-optimization',
                    },
                    {
                        id: 'rec_2',
                        title: 'S3 Lifecycle Policies',
                        description: 'Implementar políticas de ciclo de vida para 2.3TB de dados',
                        estimatedSavings: 1800,
                        priority: 'medium',
                        type: 'storage-optimization',
                    },
                    {
                        id: 'rec_3',
                        title: 'Reserved Instances',
                        description: 'Comprar RIs para instâncias de longa duração',
                        estimatedSavings: 2400,
                        priority: 'high',
                        type: 'commitment-savings',
                    },
                ],
                alerts: [
                    {
                        id: 'alert_1',
                        severity: 'critical',
                        message: 'Custo mensal excedeu o orçamento em 15%',
                        timestamp: '2024-01-15T09:00:00Z',
                    },
                    {
                        id: 'alert_2',
                        severity: 'warning',
                        message: '5 instâncias EC2 com utilização < 10% nos últimos 7 dias',
                        timestamp: '2024-01-15T08:30:00Z',
                    },
                    {
                        id: 'alert_3',
                        severity: 'info',
                        message: 'Nova recomendação de Savings Plans disponível',
                        timestamp: '2024-01-15T08:00:00Z',
                    },
                ],
            };
        },
        refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    });
    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            await refetch();
            react_hot_toast_1.default.success('Dashboard atualizado com sucesso');
        }
        catch (error) {
            react_hot_toast_1.default.error('Erro ao atualizar dashboard');
        }
        finally {
            setRefreshing(false);
        }
    };
    const handleMenuClick = (event) => {
        setMenuAnchor(event.currentTarget);
    };
    const handleMenuClose = () => {
        setMenuAnchor(null);
    };
    if (isLoading) {
        return (<material_1.Box p={3}>
        <material_1.Grid container spacing={3}>
          {Array.from({ length: 8 }).map((_, index) => (<material_1.Grid item xs={12} sm={6} md={3} key={index}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Skeleton variant="text" width="60%"/>
                  <material_1.Skeleton variant="text" width="40%"/>
                  <material_1.Skeleton variant="rectangular" height={60}/>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>))}
        </material_1.Grid>
      </material_1.Box>);
    }
    if (error) {
        return (<material_1.Box p={3}>
        <material_1.Alert severity="error" action={<material_1.Button color="inherit" size="small" onClick={handleRefresh}>
            Tentar Novamente
          </material_1.Button>}>
          Erro ao carregar dados do dashboard. Verifique sua conexão e tente novamente.
        </material_1.Alert>
      </material_1.Box>);
    }
    return (<material_1.Box p={3}>
      {/* Header */}
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h4" component="h1" fontWeight="bold">
          Dashboard de Análise de Custos
        </material_1.Typography>
        <material_1.Box display="flex" gap={1}>
          <material_1.Button variant="outlined" startIcon={<icons_material_1.Assessment />} onClick={() => window.location.href = '/analysis'}>
            Nova Análise
          </material_1.Button>
          <material_1.IconButton onClick={handleRefresh} disabled={refreshing} color="primary">
            <icons_material_1.Refresh className={refreshing ? 'animate-spin' : ''}/>
          </material_1.IconButton>
          <material_1.IconButton onClick={handleMenuClick}>
            <icons_material_1.MoreVert />
          </material_1.IconButton>
        </material_1.Box>
      </material_1.Box>

      <material_1.Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
        <material_1.MenuItem onClick={handleMenuClose}>Exportar Dados</material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose}>Configurar Alertas</material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose}>Agendar Relatório</material_1.MenuItem>
      </material_1.Menu>

      {/* Key Metrics */}
      <material_1.Grid container spacing={3} mb={3}>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard_1.MetricCard title="Custo Total" value={(0, numeral_1.default)(dashboardData?.totalCost).format('$0,0.00')} trend={dashboardData?.costTrend} icon={<icons_material_1.AttachMoney />} color="primary"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard_1.MetricCard title="Economia Potencial" value={(0, numeral_1.default)(dashboardData?.potentialSavings).format('$0,0.00')} trend="decreasing" icon={<icons_material_1.TrendingDown />} color="success"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard_1.MetricCard title="Clientes Ativos" value={dashboardData?.activeClients?.toString() || '0'} icon={<icons_material_1.Speed />} color="info"/>
        </material_1.Grid>
        <material_1.Grid item xs={12} sm={6} md={3}>
          <MetricCard_1.MetricCard title="Análises em Andamento" value={dashboardData?.runningAnalyses?.toString() || '0'} icon={<icons_material_1.Assessment />} color="warning"/>
        </material_1.Grid>
      </material_1.Grid>

      {/* Charts Row */}
      <material_1.Grid container spacing={3} mb={3}>
        <material_1.Grid item xs={12} lg={8}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom>
                Tendência de Custos (30 dias)
              </material_1.Typography>
              <material_1.Box height={300}>
                <recharts_1.ResponsiveContainer width="100%" height="100%">
                  <recharts_1.LineChart data={dashboardData?.costTrendData}>
                    <recharts_1.CartesianGrid strokeDasharray="3 3"/>
                    <recharts_1.XAxis dataKey="date"/>
                    <recharts_1.YAxis tickFormatter={(value) => (0, numeral_1.default)(value).format('$0,0')}/>
                    <recharts_1.Tooltip formatter={(value) => [(0, numeral_1.default)(value).format('$0,0.00'), 'Custo']}/>
                    <recharts_1.Legend />
                    <recharts_1.Line type="monotone" dataKey="cost" stroke="#1976d2" strokeWidth={2} dot={false} name="Custo Real"/>
                    <recharts_1.Line type="monotone" dataKey="forecast" stroke="#ff9800" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Previsão"/>
                  </recharts_1.LineChart>
                </recharts_1.ResponsiveContainer>
              </material_1.Box>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} lg={4}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom>
                Distribuição por Serviço
              </material_1.Typography>
              <material_1.Box height={300}>
                <recharts_1.ResponsiveContainer width="100%" height="100%">
                  <recharts_1.PieChart>
                    <recharts_1.Pie data={dashboardData?.serviceBreakdown} cx="50%" cy="50%" labelLine={false} label={({ name, percentage }) => `${name} ${percentage}%`} outerRadius={80} fill="#8884d8" dataKey="cost">
                      {dashboardData?.serviceBreakdown.map((entry, index) => (<recharts_1.Cell key={`cell-${index}`} fill={entry.color}/>))}
                    </recharts_1.Pie>
                    <recharts_1.Tooltip formatter={(value) => [(0, numeral_1.default)(value).format('$0,0.00'), 'Custo']}/>
                  </recharts_1.PieChart>
                </recharts_1.ResponsiveContainer>
              </material_1.Box>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>

      {/* Recommendations and Alerts */}
      <material_1.Grid container spacing={3} mb={3}>
        <material_1.Grid item xs={12} lg={6}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom>
                Principais Recomendações
              </material_1.Typography>
              <material_1.Box>
                {dashboardData?.topRecommendations.map((rec) => (<framer_motion_1.motion.div key={rec.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                    <material_1.Box p={2} mb={2} border={1} borderColor="grey.200" borderRadius={2} sx={{
                '&:hover': {
                    backgroundColor: 'grey.50',
                    cursor: 'pointer',
                },
            }}>
                      <material_1.Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                        <material_1.Typography variant="subtitle1" fontWeight="bold">
                          {rec.title}
                        </material_1.Typography>
                        <material_1.Chip label={rec.priority} size="small" color={rec.priority === 'high'
                ? 'error'
                : rec.priority === 'medium'
                    ? 'warning'
                    : 'default'}/>
                      </material_1.Box>
                      <material_1.Typography variant="body2" color="text.secondary" mb={1}>
                        {rec.description}
                      </material_1.Typography>
                      <material_1.Typography variant="body2" color="success.main" fontWeight="bold">
                        Economia: {(0, numeral_1.default)(rec.estimatedSavings).format('$0,0.00')}
                      </material_1.Typography>
                    </material_1.Box>
                  </framer_motion_1.motion.div>))}
              </material_1.Box>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
        <material_1.Grid item xs={12} lg={6}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom>
                Alertas Recentes
              </material_1.Typography>
              <material_1.Box>
                {dashboardData?.alerts.map((alert) => (<framer_motion_1.motion.div key={alert.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
                    <material_1.Alert severity={alert.severity} sx={{ mb: 1 }} icon={alert.severity === 'critical' ? (<icons_material_1.Error />) : alert.severity === 'warning' ? (<icons_material_1.Warning />) : (<icons_material_1.CheckCircle />)}>
                      <material_1.Box>
                        <material_1.Typography variant="body2">{alert.message}</material_1.Typography>
                        <material_1.Typography variant="caption" color="text.secondary">
                          {(0, date_fns_1.format)(new Date(alert.timestamp), 'dd/MM/yyyy HH:mm')}
                        </material_1.Typography>
                      </material_1.Box>
                    </material_1.Alert>
                  </framer_motion_1.motion.div>))}
              </material_1.Box>
            </material_1.CardContent>
          </material_1.Card>
        </material_1.Grid>
      </material_1.Grid>

      {/* Recent Analyses */}
      <material_1.Card>
        <material_1.CardContent>
          <material_1.Typography variant="h6" gutterBottom>
            Análises Recentes
          </material_1.Typography>
          <material_1.Grid container spacing={2}>
            {dashboardData?.recentAnalyses.map((analysis) => (<material_1.Grid item xs={12} sm={6} md={4} key={analysis.id}>
                <framer_motion_1.motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.2 }}>
                  <material_1.Card variant="outlined" sx={{ cursor: 'pointer' }}>
                    <material_1.CardContent>
                      <material_1.Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                        <material_1.Typography variant="subtitle1" fontWeight="bold">
                          {analysis.clientName}
                        </material_1.Typography>
                        <material_1.Chip label={analysis.status} size="small" color="success"/>
                      </material_1.Box>
                      <material_1.Typography variant="body2" color="text.secondary" mb={1}>
                        Custo: {(0, numeral_1.default)(analysis.totalCost).format('$0,0.00')}
                      </material_1.Typography>
                      <material_1.Typography variant="body2" color="success.main" mb={1}>
                        Economia: {(0, numeral_1.default)(analysis.potentialSavings).format('$0,0.00')}
                      </material_1.Typography>
                      <material_1.Typography variant="caption" color="text.secondary">
                        {(0, date_fns_1.format)(new Date(analysis.completedAt), 'dd/MM/yyyy HH:mm')}
                      </material_1.Typography>
                    </material_1.CardContent>
                  </material_1.Card>
                </framer_motion_1.motion.div>
              </material_1.Grid>))}
          </material_1.Grid>
        </material_1.CardContent>
      </material_1.Card>
    </material_1.Box>);
};
exports.DashboardPage = DashboardPage;
//# sourceMappingURL=DashboardPage.js.map