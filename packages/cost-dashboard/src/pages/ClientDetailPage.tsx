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
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Paper,
  Tab,
  Tabs,
  Alert,
  LinearProgress,
} from '@mui/material';
import {
  ArrowBack,
  MoreVert,
  Business,
  AccountBalance,
  TrendingUp,
  Assessment,
  Edit,
  Delete,
  Refresh,
  CloudQueue,
  AttachMoney,
  Speed,
  Warning,
  CheckCircle,
  Schedule,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { format, subDays } from 'date-fns';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';
import { CostAnalyzerAPI } from '../services/api';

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
      id={`client-tabpanel-${index}`}
      aria-labelledby={`client-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface ClientDetail {
  id: string;
  name: string;
  email: string;
  company: string;
  awsAccountId: string;
  totalCost: number;
  potentialSavings: number;
  lastAnalysis: string;
  status: 'active' | 'inactive';
  createdAt: string;
  region: string;
  monthlyBudget: number;
  costTrend: 'increasing' | 'decreasing' | 'stable';
  services: Array<{
    name: string;
    cost: number;
    percentage: number;
  }>;
  recommendations: Array<{
    id: string;
    title: string;
    description: string;
    estimatedSavings: number;
    priority: 'high' | 'medium' | 'low';
    status: 'pending' | 'implemented' | 'dismissed';
  }>;
  analyses: Array<{
    id: string;
    date: string;
    status: string;
    totalCost: number;
    savings: number;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export const ClientDetailPage: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const api = new CostAnalyzerAPI();

  const { data: client, isLoading, error } = useQuery({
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
        status: 'active' as const,
        createdAt: '2024-01-01T00:00:00Z',
        region: 'us-east-1',
        monthlyBudget: 50000,
        costTrend: 'increasing' as const,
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
            priority: 'high' as const,
            status: 'pending' as const,
          },
          {
            id: 'rec_2',
            title: 'S3 Lifecycle Policies',
            description: 'Implementar políticas de ciclo de vida para 2.3TB de dados',
            estimatedSavings: 1800,
            priority: 'medium' as const,
            status: 'pending' as const,
          },
          {
            id: 'rec_3',
            title: 'Reserved Instances',
            description: 'Comprar RIs para instâncias de longa duração',
            estimatedSavings: 2400,
            priority: 'high' as const,
            status: 'implemented' as const,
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
      } as ClientDetail;
    },
    enabled: !!clientId,
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleBack = () => {
    navigate('/clients');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'implemented': return 'success';
      case 'pending': return 'warning';
      case 'dismissed': return 'default';
      default: return 'default';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp color="error" />;
      case 'decreasing': return <TrendingUp sx={{ transform: 'rotate(180deg)' }} color="success" />;
      case 'stable': return <Speed color="info" />;
      default: return <Speed />;
    }
  };

  if (isLoading) {
    return (
      <Box p={3}>
        <LinearProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Carregando detalhes do cliente...
        </Typography>
      </Box>
    );
  }

  if (error || !client) {
    return (
      <Box p={3}>
        <Alert severity="error">
          Erro ao carregar detalhes do cliente
        </Alert>
      </Box>
    );
  }

  const budgetUsagePercentage = (client.totalCost / client.monthlyBudget) * 100;

  return (
    <Box p={3}>
      <Box display="flex" alignItems="center" mb={3}>
        <IconButton onClick={handleBack} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Box flexGrow={1}>
          <Typography variant="h4" gutterBottom>
            {client.name}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {client.company}
          </Typography>
        </Box>
        <IconButton onClick={handleMenuClick}>
          <MoreVert />
        </IconButton>
      </Box>

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}>
                  <Business sx={{ fontSize: 40 }} />
                </Avatar>
                <Typography variant="h6" gutterBottom>
                  {client.name}
                </Typography>
                <Chip
                  label={client.status === 'active' ? 'Ativo' : 'Inativo'}
                  color={client.status === 'active' ? 'success' : 'default'}
                  sx={{ mb: 2 }}
                />
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {client.email}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Conta AWS: {client.awsAccountId}
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={9}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <AttachMoney color="primary" />
                    <Typography variant="h6" sx={{ ml: 1 }}>
                      {formatCurrency(client.totalCost)}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Custo Total
                  </Typography>
                  <Box display="flex" alignItems="center" mt={1}>
                    {getTrendIcon(client.costTrend)}
                    <Typography variant="caption" sx={{ ml: 0.5 }}>
                      {client.costTrend === 'increasing' ? 'Aumentando' : 
                       client.costTrend === 'decreasing' ? 'Diminuindo' : 'Estável'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <TrendingUp color="success" />
                    <Typography variant="h6" sx={{ ml: 1 }}>
                      {formatCurrency(client.potentialSavings)}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Economia Potencial
                  </Typography>
                  <Typography variant="caption" color="success.main">
                    {((client.potentialSavings / client.totalCost) * 100).toFixed(1)}% do total
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <AccountBalance color="info" />
                    <Typography variant="h6" sx={{ ml: 1 }}>
                      {formatCurrency(client.monthlyBudget)}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Orçamento Mensal
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(budgetUsagePercentage, 100)}
                    color={budgetUsagePercentage > 90 ? 'error' : budgetUsagePercentage > 75 ? 'warning' : 'success'}
                    sx={{ mt: 1 }}
                  />
                  <Typography variant="caption">
                    {budgetUsagePercentage.toFixed(1)}% utilizado
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Schedule color="action" />
                    <Typography variant="body1" sx={{ ml: 1 }}>
                      Última Análise
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {format(new Date(client.lastAnalysis), 'dd/MM/yyyy HH:mm')}
                  </Typography>
                  <Button size="small" sx={{ mt: 1 }}>
                    Nova Análise
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="client detail tabs">
          <Tab label="Visão Geral" />
          <Tab label="Serviços" />
          <Tab label="Recomendações" />
          <Tab label="Histórico" />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Distribuição de Custos por Serviço
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={client.services}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} ${percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="cost"
                    >
                      {client.services.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Informações da Conta
                </Typography>
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <CloudQueue />
                    </ListItemIcon>
                    <ListItemText
                      primary="Região Principal"
                      secondary={client.region}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Business />
                    </ListItemIcon>
                    <ListItemText
                      primary="Empresa"
                      secondary={client.company}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <Schedule />
                    </ListItemIcon>
                    <ListItemText
                      primary="Cliente desde"
                      secondary={format(new Date(client.createdAt), 'dd/MM/yyyy')}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Grid container spacing={3}>
          {client.services.map((service, index) => (
            <Grid item xs={12} sm={6} md={4} key={service.name}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {service.name}
                  </Typography>
                  <Typography variant="h4" color="primary" gutterBottom>
                    {formatCurrency(service.cost)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {service.percentage}% do total
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={service.percentage}
                    sx={{ mt: 1 }}
                  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          {client.recommendations.map((recommendation) => (
            <Grid item xs={12} key={recommendation.id}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="between" alignItems="flex-start" mb={2}>
                    <Box flexGrow={1}>
                      <Typography variant="h6" gutterBottom>
                        {recommendation.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {recommendation.description}
                      </Typography>
                    </Box>
                    <Box display="flex" gap={1}>
                      <Chip
                        label={recommendation.priority}
                        color={getPriorityColor(recommendation.priority)}
                        size="small"
                      />
                      <Chip
                        label={recommendation.status}
                        color={getStatusColor(recommendation.status)}
                        size="small"
                      />
                    </Box>
                  </Box>
                  <Box display="flex" justifyContent="between" alignItems="center">
                    <Typography variant="h6" color="success.main">
                      Economia: {formatCurrency(recommendation.estimatedSavings)}
                    </Typography>
                    <Box>
                      <Button variant="outlined" size="small" sx={{ mr: 1 }}>
                        Ver Detalhes
                      </Button>
                      {recommendation.status === 'pending' && (
                        <Button variant="contained" size="small">
                          Implementar
                        </Button>
                      )}
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Histórico de Análises
            </Typography>
            <List>
              {client.analyses.map((analysis) => (
                <ListItem key={analysis.id}>
                  <ListItemIcon>
                    <Assessment />
                  </ListItemIcon>
                  <ListItemText
                    primary={`Análise de ${format(new Date(analysis.date), 'dd/MM/yyyy HH:mm')}`}
                    secondary={
                      <Box>
                        <Typography variant="body2" component="span">
                          Custo Total: {formatCurrency(analysis.totalCost)} | 
                          Economia Identificada: {formatCurrency(analysis.savings)}
                        </Typography>
                      </Box>
                    }
                  />
                  <Chip
                    label={analysis.status}
                    color="success"
                    size="small"
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </TabPanel>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          <Edit sx={{ mr: 1 }} />
          Editar Cliente
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Assessment sx={{ mr: 1 }} />
          Nova Análise
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Refresh sx={{ mr: 1 }} />
          Atualizar Dados
        </MenuItem>
        <MenuItem onClick={handleMenuClose} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          Excluir Cliente
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ClientDetailPage;