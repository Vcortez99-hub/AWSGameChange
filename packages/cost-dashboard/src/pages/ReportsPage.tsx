import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem as SelectMenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Skeleton,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import {
  Add,
  Download,
  MoreVert,
  Assessment,
  PictureAsPdf,
  TableChart,
  Schedule,
  TrendingUp,
  Visibility,
  Delete,
  Share,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, subDays, subMonths } from 'date-fns';
import toast from 'react-hot-toast';
import { CostAnalyzerAPI } from '../services/api';

interface Report {
  id: string;
  title: string;
  type: 'cost-analysis' | 'optimization' | 'usage' | 'forecast';
  format: 'pdf' | 'excel' | 'csv';
  status: 'generating' | 'ready' | 'failed';
  clientId?: string;
  clientName?: string;
  createdAt: string;
  completedAt?: string;
  fileSize?: string;
  downloadUrl?: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`reports-tabpanel-${index}`}
      aria-labelledby={`reports-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export const ReportsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    type: 'cost-analysis',
    format: 'pdf',
    clientId: '',
    dateRange: '30',
  });

  const api = new CostAnalyzerAPI();
  const queryClient = useQueryClient();

  const { data: reports = [], isLoading, error } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      // Simulação de dados para demonstração
      return [
        {
          id: 'report_1',
          title: 'Análise de Custos - Janeiro 2024',
          type: 'cost-analysis' as const,
          format: 'pdf' as const,
          status: 'ready' as const,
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
          type: 'optimization' as const,
          format: 'excel' as const,
          status: 'ready' as const,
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
          type: 'forecast' as const,
          format: 'pdf' as const,
          status: 'generating' as const,
          clientId: 'client_3',
          clientName: 'Corporação Global',
          createdAt: '2024-01-15T16:00:00Z',
        },
        {
          id: 'report_4',
          title: 'Análise de Uso - Dezembro 2023',
          type: 'usage' as const,
          format: 'csv' as const,
          status: 'failed' as const,
          clientId: 'client_1',
          clientName: 'Empresa Tech Ltda',
          createdAt: '2024-01-13T09:15:00Z',
        },
      ] as Report[];
    },
  });

  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      return [
        { id: 'client_1', name: 'Empresa Tech Ltda' },
        { id: 'client_2', name: 'Startup Inovadora' },
        { id: 'client_3', name: 'Corporação Global' },
      ];
    },
  });

  const createReportMutation = useMutation({
    mutationFn: async (reportData: any) => {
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
      toast.success('Relatório criado com sucesso!');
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
      toast.error('Erro ao criar relatório');
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, report: Report) => {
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
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    const clientName = clients.find(c => c.id === formData.clientId)?.name || '';

    createReportMutation.mutate({
      ...formData,
      clientName,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'success';
      case 'generating': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ready': return 'Pronto';
      case 'generating': return 'Gerando';
      case 'failed': return 'Falhou';
      default: return status;
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'cost-analysis': return 'Análise de Custos';
      case 'optimization': return 'Otimização';
      case 'usage': return 'Uso';
      case 'forecast': return 'Previsão';
      default: return type;
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'pdf': return <PictureAsPdf />;
      case 'excel': return <TableChart />;
      case 'csv': return <TableChart />;
      default: return <Assessment />;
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
    return (
      <Box p={3}>
        <Typography variant="h4" gutterBottom>
          Relatórios
        </Typography>
        <Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="80%" />
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="rectangular" height={60} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Typography variant="h6" color="error">
          Erro ao carregar relatórios
        </Typography>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Relatórios ({reports.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleCreateReport}
          sx={{
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            '&:hover': {
              background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
            },
          }}
        >
          Novo Relatório
        </Button>
      </Box>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="reports tabs">
          <Tab label={`Todos (${reports.length})`} />
          <Tab label={`Prontos (${reports.filter(r => r.status === 'ready').length})`} />
          <Tab label={`Gerando (${reports.filter(r => r.status === 'generating').length})`} />
          <Tab label={`Falharam (${reports.filter(r => r.status === 'failed').length})`} />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={tabValue}>
        <Grid container spacing={3}>
          {filteredReports.map((report, index) => (
            <Grid item xs={12} md={6} lg={4} key={report.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card
                  sx={{
                    height: '100%',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                    },
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={2}>
                        {getFormatIcon(report.format)}
                        <Box>
                          <Typography variant="h6" noWrap>
                            {report.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {report.clientName}
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuClick(e, report)}
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>

                    <Box display="flex" gap={1} mb={2}>
                      <Chip
                        label={getStatusText(report.status)}
                        color={getStatusColor(report.status)}
                        size="small"
                      />
                      <Chip
                        label={getTypeText(report.type)}
                        variant="outlined"
                        size="small"
                      />
                      <Chip
                        label={report.format.toUpperCase()}
                        variant="outlined"
                        size="small"
                      />
                    </Box>

                    <Box mb={2}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Criado: {format(new Date(report.createdAt), 'dd/MM/yyyy HH:mm')}
                      </Typography>
                      {report.completedAt && (
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Concluído: {format(new Date(report.completedAt), 'dd/MM/yyyy HH:mm')}
                        </Typography>
                      )}
                      {report.fileSize && (
                        <Typography variant="body2" color="text.secondary">
                          Tamanho: {report.fileSize}
                        </Typography>
                      )}
                    </Box>

                    {report.status === 'ready' && (
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<Download />}
                        onClick={() => toast.info('Download iniciado')}
                      >
                        Download
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        {selectedReport?.status === 'ready' && (
          <MenuItem onClick={handleMenuClose}>
            <Download sx={{ mr: 1 }} />
            Download
          </MenuItem>
        )}
        <MenuItem onClick={handleMenuClose}>
          <Visibility sx={{ mr: 1 }} />
          Ver Detalhes
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Share sx={{ mr: 1 }} />
          Compartilhar
        </MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          Excluir
        </MenuItem>
      </Menu>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Novo Relatório</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Título do Relatório"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              margin="normal"
              required
            />
            
            <FormControl fullWidth margin="normal" required>
              <InputLabel>Tipo de Relatório</InputLabel>
              <Select
                value={formData.type}
                label="Tipo de Relatório"
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <SelectMenuItem value="cost-analysis">Análise de Custos</SelectMenuItem>
                <SelectMenuItem value="optimization">Otimização</SelectMenuItem>
                <SelectMenuItem value="usage">Análise de Uso</SelectMenuItem>
                <SelectMenuItem value="forecast">Previsão</SelectMenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal" required>
              <InputLabel>Cliente</InputLabel>
              <Select
                value={formData.clientId}
                label="Cliente"
                onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
              >
                {clients.map((client) => (
                  <SelectMenuItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectMenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal">
              <InputLabel>Formato</InputLabel>
              <Select
                value={formData.format}
                label="Formato"
                onChange={(e) => setFormData({ ...formData, format: e.target.value })}
              >
                <SelectMenuItem value="pdf">PDF</SelectMenuItem>
                <SelectMenuItem value="excel">Excel</SelectMenuItem>
                <SelectMenuItem value="csv">CSV</SelectMenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth margin="normal">
              <InputLabel>Período</InputLabel>
              <Select
                value={formData.dateRange}
                label="Período"
                onChange={(e) => setFormData({ ...formData, dateRange: e.target.value })}
              >
                <SelectMenuItem value="7">Últimos 7 dias</SelectMenuItem>
                <SelectMenuItem value="30">Últimos 30 dias</SelectMenuItem>
                <SelectMenuItem value="90">Últimos 90 dias</SelectMenuItem>
                <SelectMenuItem value="365">Último ano</SelectMenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={createReportMutation.isPending}
          >
            {createReportMutation.isPending ? 'Criando...' : 'Criar Relatório'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReportsPage;