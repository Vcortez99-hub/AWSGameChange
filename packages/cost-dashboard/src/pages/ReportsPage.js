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
exports.ReportsPage = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const framer_motion_1 = require("framer-motion");
const react_query_1 = require("@tanstack/react-query");
const date_fns_1 = require("date-fns");
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
const api_1 = require("../services/api");
function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (<div role="tabpanel" hidden={value !== index} id={`reports-tabpanel-${index}`} aria-labelledby={`reports-tab-${index}`} {...other}>
      {value === index && <material_1.Box sx={{ p: 3 }}>{children}</material_1.Box>}
    </div>);
}
const ReportsPage = () => {
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [selectedReport, setSelectedReport] = (0, react_1.useState)(null);
    const [menuAnchor, setMenuAnchor] = (0, react_1.useState)(null);
    const [dialogOpen, setDialogOpen] = (0, react_1.useState)(false);
    const [formData, setFormData] = (0, react_1.useState)({
        title: '',
        type: 'cost-analysis',
        format: 'pdf',
        clientId: '',
        dateRange: '30',
    });
    const api = new api_1.CostAnalyzerAPI();
    const queryClient = (0, react_query_1.useQueryClient)();
    const { data: reports = [], isLoading, error } = (0, react_query_1.useQuery)({
        queryKey: ['reports'],
        queryFn: async () => {
            // Simulação de dados para demonstração
            return [
                {
                    id: 'report_1',
                    title: 'Análise de Custos - Janeiro 2024',
                    type: 'cost-analysis',
                    format: 'pdf',
                    status: 'ready',
                    clientId: 'client_1',
                    clientName: 'Empresa Tech Ltda',
                    createdAt: '2024-01-15T10:30:00Z',
                    completedAt: '2024-01-15T10:35:00Z',
                    fileSize: '2.3 MB',
                    downloadUrl: '#',
                },
                {
                    id: 'report_2',
                    title: 'Relatório de Otimização - Q4 2023',
                    type: 'optimization',
                    format: 'excel',
                    status: 'ready',
                    clientId: 'client_2',
                    clientName: 'Startup Inovadora',
                    createdAt: '2024-01-14T15:45:00Z',
                    completedAt: '2024-01-14T15:50:00Z',
                    fileSize: '1.8 MB',
                    downloadUrl: '#',
                },
                {
                    id: 'report_3',
                    title: 'Previsão de Custos - Fevereiro 2024',
                    type: 'forecast',
                    format: 'pdf',
                    status: 'generating',
                    clientId: 'client_3',
                    clientName: 'Corporação Global',
                    createdAt: '2024-01-15T16:00:00Z',
                },
                {
                    id: 'report_4',
                    title: 'Análise de Uso - Dezembro 2023',
                    type: 'usage',
                    format: 'csv',
                    status: 'failed',
                    clientId: 'client_1',
                    clientName: 'Empresa Tech Ltda',
                    createdAt: '2024-01-13T09:15:00Z',
                },
            ];
        },
    });
    const { data: clients = [] } = (0, react_query_1.useQuery)({
        queryKey: ['clients'],
        queryFn: async () => {
            return [
                { id: 'client_1', name: 'Empresa Tech Ltda' },
                { id: 'client_2', name: 'Startup Inovadora' },
                { id: 'client_3', name: 'Corporação Global' },
            ];
        },
    });
    const createReportMutation = (0, react_query_1.useMutation)({
        mutationFn: async (reportData) => {
            // Simulação de criação de relatório
            await new Promise(resolve => setTimeout(resolve, 1000));
            return {
                ...reportData,
                id: `report_${Date.now()}`,
                status: 'generating',
                createdAt: new Date().toISOString(),
            };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reports'] });
            react_hot_toast_1.default.success('Relatório criado com sucesso!');
            setDialogOpen(false);
            setFormData({
                title: '',
                type: 'cost-analysis',
                format: 'pdf',
                clientId: '',
                dateRange: '30',
            });
        },
        onError: () => {
            react_hot_toast_1.default.error('Erro ao criar relatório');
        },
    });
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const handleMenuClick = (event, report) => {
        setSelectedReport(report);
        setMenuAnchor(event.currentTarget);
    };
    const handleMenuClose = () => {
        setMenuAnchor(null);
        setSelectedReport(null);
    };
    const handleCreateReport = () => {
        setDialogOpen(true);
    };
    const handleSubmit = () => {
        if (!formData.title || !formData.clientId) {
            react_hot_toast_1.default.error('Preencha todos os campos obrigatórios');
            return;
        }
        const clientName = clients.find(c => c.id === formData.clientId)?.name || '';
        createReportMutation.mutate({
            ...formData,
            clientName,
        });
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'ready': return 'success';
            case 'generating': return 'warning';
            case 'failed': return 'error';
            default: return 'default';
        }
    };
    const getStatusText = (status) => {
        switch (status) {
            case 'ready': return 'Pronto';
            case 'generating': return 'Gerando';
            case 'failed': return 'Falhou';
            default: return status;
        }
    };
    const getTypeText = (type) => {
        switch (type) {
            case 'cost-analysis': return 'Análise de Custos';
            case 'optimization': return 'Otimização';
            case 'usage': return 'Uso';
            case 'forecast': return 'Previsão';
            default: return type;
        }
    };
    const getFormatIcon = (format) => {
        switch (format) {
            case 'pdf': return <icons_material_1.PictureAsPdf />;
            case 'excel': return <icons_material_1.TableChart />;
            case 'csv': return <icons_material_1.TableChart />;
            default: return <icons_material_1.Assessment />;
        }
    };
    const filteredReports = reports.filter(report => {
        switch (tabValue) {
            case 0: return true; // Todos
            case 1: return report.status === 'ready';
            case 2: return report.status === 'generating';
            case 3: return report.status === 'failed';
            default: return true;
        }
    });
    if (isLoading) {
        return (<material_1.Box p={3}>
        <material_1.Typography variant="h4" gutterBottom>
          Relatórios
        </material_1.Typography>
        <material_1.Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, index) => (<material_1.Grid item xs={12} md={6} lg={4} key={index}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Skeleton variant="text" width="80%"/>
                  <material_1.Skeleton variant="text" width="60%"/>
                  <material_1.Skeleton variant="rectangular" height={60}/>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>))}
        </material_1.Grid>
      </material_1.Box>);
    }
    if (error) {
        return (<material_1.Box p={3}>
        <material_1.Typography variant="h6" color="error">
          Erro ao carregar relatórios
        </material_1.Typography>
      </material_1.Box>);
    }
    return (<material_1.Box p={3}>
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h4" gutterBottom>
          Relatórios ({reports.length})
        </material_1.Typography>
        <material_1.Button variant="contained" startIcon={<icons_material_1.Add />} onClick={handleCreateReport} sx={{
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            '&:hover': {
                background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
            },
        }}>
          Novo Relatório
        </material_1.Button>
      </material_1.Box>

      <material_1.Paper sx={{ mb: 3 }}>
        <material_1.Tabs value={tabValue} onChange={handleTabChange} aria-label="reports tabs">
          <material_1.Tab label={`Todos (${reports.length})`}/>
          <material_1.Tab label={`Prontos (${reports.filter(r => r.status === 'ready').length})`}/>
          <material_1.Tab label={`Gerando (${reports.filter(r => r.status === 'generating').length})`}/>
          <material_1.Tab label={`Falharam (${reports.filter(r => r.status === 'failed').length})`}/>
        </material_1.Tabs>
      </material_1.Paper>

      <TabPanel value={tabValue} index={tabValue}>
        <material_1.Grid container spacing={3}>
          {filteredReports.map((report, index) => (<material_1.Grid item xs={12} md={6} lg={4} key={report.id}>
              <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.1 }}>
                <material_1.Card sx={{
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                },
            }}>
                  <material_1.CardContent>
                    <material_1.Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <material_1.Box display="flex" alignItems="center" gap={2}>
                        {getFormatIcon(report.format)}
                        <material_1.Box>
                          <material_1.Typography variant="h6" noWrap>
                            {report.title}
                          </material_1.Typography>
                          <material_1.Typography variant="body2" color="text.secondary">
                            {report.clientName}
                          </material_1.Typography>
                        </material_1.Box>
                      </material_1.Box>
                      <material_1.IconButton size="small" onClick={(e) => handleMenuClick(e, report)}>
                        <icons_material_1.MoreVert />
                      </material_1.IconButton>
                    </material_1.Box>

                    <material_1.Box display="flex" gap={1} mb={2}>
                      <material_1.Chip label={getStatusText(report.status)} color={getStatusColor(report.status)} size="small"/>
                      <material_1.Chip label={getTypeText(report.type)} variant="outlined" size="small"/>
                      <material_1.Chip label={report.format.toUpperCase()} variant="outlined" size="small"/>
                    </material_1.Box>

                    <material_1.Box mb={2}>
                      <material_1.Typography variant="body2" color="text.secondary" gutterBottom>
                        Criado: {(0, date_fns_1.format)(new Date(report.createdAt), 'dd/MM/yyyy HH:mm')}
                      </material_1.Typography>
                      {report.completedAt && (<material_1.Typography variant="body2" color="text.secondary" gutterBottom>
                          Concluído: {(0, date_fns_1.format)(new Date(report.completedAt), 'dd/MM/yyyy HH:mm')}
                        </material_1.Typography>)}
                      {report.fileSize && (<material_1.Typography variant="body2" color="text.secondary">
                          Tamanho: {report.fileSize}
                        </material_1.Typography>)}
                    </material_1.Box>

                    {report.status === 'ready' && (<material_1.Button fullWidth variant="outlined" startIcon={<icons_material_1.Download />} onClick={() => react_hot_toast_1.default.info('Download iniciado')}>
                        Download
                      </material_1.Button>)}
                  </material_1.CardContent>
                </material_1.Card>
              </framer_motion_1.motion.div>
            </material_1.Grid>))}
        </material_1.Grid>
      </TabPanel>

      <material_1.Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
        {selectedReport?.status === 'ready' && (<material_1.MenuItem onClick={handleMenuClose}>
            <icons_material_1.Download sx={{ mr: 1 }}/>
            Download
          </material_1.MenuItem>)}
        <material_1.MenuItem onClick={handleMenuClose}>
          <icons_material_1.Visibility sx={{ mr: 1 }}/>
          Ver Detalhes
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose}>
          <icons_material_1.Share sx={{ mr: 1 }}/>
          Compartilhar
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <icons_material_1.Delete sx={{ mr: 1 }}/>
          Excluir
        </material_1.MenuItem>
      </material_1.Menu>

      <material_1.Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <material_1.DialogTitle>Novo Relatório</material_1.DialogTitle>
        <material_1.DialogContent>
          <material_1.Box component="form" sx={{ mt: 1 }}>
            <material_1.TextField fullWidth label="Título do Relatório" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} margin="normal" required/>
            
            <material_1.FormControl fullWidth margin="normal" required>
              <material_1.InputLabel>Tipo de Relatório</material_1.InputLabel>
              <material_1.Select value={formData.type} label="Tipo de Relatório" onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                <material_1.MenuItem value="cost-analysis">Análise de Custos</material_1.MenuItem>
                <material_1.MenuItem value="optimization">Otimização</material_1.MenuItem>
                <material_1.MenuItem value="usage">Análise de Uso</material_1.MenuItem>
                <material_1.MenuItem value="forecast">Previsão</material_1.MenuItem>
              </material_1.Select>
            </material_1.FormControl>

            <material_1.FormControl fullWidth margin="normal" required>
              <material_1.InputLabel>Cliente</material_1.InputLabel>
              <material_1.Select value={formData.clientId} label="Cliente" onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}>
                {clients.map((client) => (<material_1.MenuItem key={client.id} value={client.id}>
                    {client.name}
                  </material_1.MenuItem>))}
              </material_1.Select>
            </material_1.FormControl>

            <material_1.FormControl fullWidth margin="normal">
              <material_1.InputLabel>Formato</material_1.InputLabel>
              <material_1.Select value={formData.format} label="Formato" onChange={(e) => setFormData({ ...formData, format: e.target.value })}>
                <material_1.MenuItem value="pdf">PDF</material_1.MenuItem>
                <material_1.MenuItem value="excel">Excel</material_1.MenuItem>
                <material_1.MenuItem value="csv">CSV</material_1.MenuItem>
              </material_1.Select>
            </material_1.FormControl>

            <material_1.FormControl fullWidth margin="normal">
              <material_1.InputLabel>Período</material_1.InputLabel>
              <material_1.Select value={formData.dateRange} label="Período" onChange={(e) => setFormData({ ...formData, dateRange: e.target.value })}>
                <material_1.MenuItem value="7">Últimos 7 dias</material_1.MenuItem>
                <material_1.MenuItem value="30">Últimos 30 dias</material_1.MenuItem>
                <material_1.MenuItem value="90">Últimos 90 dias</material_1.MenuItem>
                <material_1.MenuItem value="365">Último ano</material_1.MenuItem>
              </material_1.Select>
            </material_1.FormControl>
          </material_1.Box>
        </material_1.DialogContent>
        <material_1.DialogActions>
          <material_1.Button onClick={() => setDialogOpen(false)}>
            Cancelar
          </material_1.Button>
          <material_1.Button onClick={handleSubmit} variant="contained" disabled={createReportMutation.isPending}>
            {createReportMutation.isPending ? 'Criando...' : 'Criar Relatório'}
          </material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
};
exports.ReportsPage = ReportsPage;
exports.default = exports.ReportsPage;
//# sourceMappingURL=ReportsPage.js.map