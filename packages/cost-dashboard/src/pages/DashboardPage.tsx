import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Alert,
  Skeleton,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  AttachMoney,
  Speed,
  Refresh,
  MoreVert,
  Assessment,
  Warning,
  CheckCircle,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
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
import numeral from 'numeral';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import toast from 'react-hot-toast';

import { CostAnalyzerAPI } from '../services/api';
import { LoadingSpinner } from '../components/UI/LoadingSpinner';
import { MetricCard } from '../components/Dashboard/MetricCard';
import { CostTrendChart } from '../components/Dashboard/CostTrendChart';
import { ServiceBreakdownChart } from '../components/Dashboard/ServiceBreakdownChart';
import { RecommendationsPanel } from '../components/Dashboard/RecommendationsPanel';
import { AlertsPanel } from '../components/Dashboard/AlertsPanel';
import { QuickActionsPanel } from '../components/Dashboard/QuickActionsPanel';

interface DashboardData {
  totalCost: number;
  costTrend: 'increasing' | 'decreasing' | 'stable';
  potentialSavings: number;
  activeClients: number;
  runningAnalyses: number;
  recentAnalyses: Array<{
    id: string;
    clientName: string;
    status: string;
    totalCost: number;
    potentialSavings: number;
    completedAt: string;
  }>;
  costTrendData: Array<{
    date: string;
    cost: number;
    forecast?: number;
  }>;
  serviceBreakdown: Array<{
    name: string;
    cost: number;
    percentage: number;
    color: string;
  }>;
  topRecommendations: Array<{
    id: string;
    title: string;
    description: string;
    estimatedSavings: number;
    priority: 'high' | 'medium' | 'low';
    type: string;
  }>;
  alerts: Array<{
    id: string;
    severity: 'critical' | 'warning' | 'info';
    message: string;
    timestamp: string;
  }>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export const DashboardPage: React.FC = () => {
  const [refreshing, setRefreshing] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [dateRange, setDateRange] = useState({
    start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  });

  const {
    data: dashboardData,
    isLoading,
    error,
    refetch,
  } = useQuery<DashboardData>({
    queryKey: ['dashboard', dateRange],
    queryFn: async () => {
      // Simulate API call - replace with actual API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        totalCost: 45678.90,
        costTrend: 'increasing' as const,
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
          date: format(subDays(new Date(), 29 - i), 'MM/dd'),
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
            priority: 'high' as const,
            type: 'cost-optimization',
          },
          {
            id: 'rec_2',
            title: 'S3 Lifecycle Policies',
            description: 'Implementar políticas de ciclo de vida para 2.3TB de dados',
            estimatedSavings: 1800,
            priority: 'medium' as const,
            type: 'storage-optimization',
          },
          {
            id: 'rec_3',
            title: 'Reserved Instances',
            description: 'Comprar RIs para instâncias de longa duração',
            estimatedSavings: 2400,
            priority: 'high' as const,
            type: 'commitment-savings',
          },
        ],
        alerts: [
          {
            id: 'alert_1',
            severity: 'critical' as const,
            message: 'Custo mensal excedeu o orçamento em 15%',
            timestamp: '2024-01-15T09:00:00Z',
          },
          {
            id: 'alert_2',
            severity: 'warning' as const,
            message: '5 instâncias EC2 com utilização < 10% nos últimos 7 dias',
            timestamp: '2024-01-15T08:30:00Z',
          },
          {
            id: 'alert_3',
            severity: 'info' as const,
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
      toast.success('Dashboard atualizado com sucesso');
    } catch (error) {
      toast.error('Erro ao atualizar dashboard');
    } finally {
      setRefreshing(false);
    }
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  if (isLoading) {
    return (
      <Box p={3}>
        <Grid container spacing={3}>
          {Array.from({ length: 8 }).map((_, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="text" width="40%" />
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
        <Alert severity="error" action={
          <Button color="inherit" size="small" onClick={handleRefresh}>
            Tentar Novamente
          </Button>
        }>
          Erro ao carregar dados do dashboard. Verifique sua conexão e tente novamente.
        </Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Dashboard de Análise de Custos
        </Typography>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Assessment />}
            onClick={() => window.location.href = '/analysis'}
          >
            Nova Análise
          </Button>
          <IconButton
            onClick={handleRefresh}
            disabled={refreshing}
            color="primary"
          >
            <Refresh className={refreshing ? 'animate-spin' : ''} />
          </IconButton>
          <IconButton onClick={handleMenuClick}>
            <MoreVert />
          </IconButton>
        </Box>
      </Box>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>Exportar Dados</MenuItem>
        <MenuItem onClick={handleMenuClose}>Configurar Alertas</MenuItem>
        <MenuItem onClick={handleMenuClose}>Agendar Relatório</MenuItem>
      </Menu>

      {/* Key Metrics */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Custo Total"
            value={numeral(dashboardData?.totalCost).format('$0,0.00')}
            trend={dashboardData?.costTrend}
            icon={<AttachMoney />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Economia Potencial"
            value={numeral(dashboardData?.potentialSavings).format('$0,0.00')}
            trend="decreasing"
            icon={<TrendingDown />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Clientes Ativos"
            value={dashboardData?.activeClients?.toString() || '0'}
            icon={<Speed />}
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Análises em Andamento"
            value={dashboardData?.runningAnalyses?.toString() || '0'}
            icon={<Assessment />}
            color="warning"
          />
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Tendência de Custos (30 dias)
              </Typography>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dashboardData?.costTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(value) => numeral(value).format('$0,0')} />
                    <Tooltip
                      formatter={(value: number) => [numeral(value).format('$0,0.00'), 'Custo']}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="cost"
                      stroke="#1976d2"
                      strokeWidth={2}
                      dot={false}
                      name="Custo Real"
                    />
                    <Line
                      type="monotone"
                      dataKey="forecast"
                      stroke="#ff9800"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="Previsão"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Distribuição por Serviço
              </Typography>
              <Box height={300}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dashboardData?.serviceBreakdown}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} ${percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="cost"
                    >
                      {dashboardData?.serviceBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [numeral(value).format('$0,0.00'), 'Custo']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recommendations and Alerts */}
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Principais Recomendações
              </Typography>
              <Box>
                {dashboardData?.topRecommendations.map((rec) => (
                  <motion.div
                    key={rec.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Box
                      p={2}
                      mb={2}
                      border={1}
                      borderColor="grey.200"
                      borderRadius={2}
                      sx={{
                        '&:hover': {
                          backgroundColor: 'grey.50',
                          cursor: 'pointer',
                        },
                      }}
                    >
                      <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {rec.title}
                        </Typography>
                        <Chip
                          label={rec.priority}
                          size="small"
                          color={
                            rec.priority === 'high'
                              ? 'error'
                              : rec.priority === 'medium'
                              ? 'warning'
                              : 'default'
                          }
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" mb={1}>
                        {rec.description}
                      </Typography>
                      <Typography variant="body2" color="success.main" fontWeight="bold">
                        Economia: {numeral(rec.estimatedSavings).format('$0,0.00')}
                      </Typography>
                    </Box>
                  </motion.div>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Alertas Recentes
              </Typography>
              <Box>
                {dashboardData?.alerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Alert
                      severity={alert.severity}
                      sx={{ mb: 1 }}
                      icon={
                        alert.severity === 'critical' ? (
                          <ErrorIcon />
                        ) : alert.severity === 'warning' ? (
                          <Warning />
                        ) : (
                          <CheckCircle />
                        )
                      }
                    >
                      <Box>
                        <Typography variant="body2">{alert.message}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {format(new Date(alert.timestamp), 'dd/MM/yyyy HH:mm')}
                        </Typography>
                      </Box>
                    </Alert>
                  </motion.div>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Analyses */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Análises Recentes
          </Typography>
          <Grid container spacing={2}>
            {dashboardData?.recentAnalyses.map((analysis) => (
              <Grid item xs={12} sm={6} md={4} key={analysis.id}>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card variant="outlined" sx={{ cursor: 'pointer' }}>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {analysis.clientName}
                        </Typography>
                        <Chip
                          label={analysis.status}
                          size="small"
                          color="success"
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary" mb={1}>
                        Custo: {numeral(analysis.totalCost).format('$0,0.00')}
                      </Typography>
                      <Typography variant="body2" color="success.main" mb={1}>
                        Economia: {numeral(analysis.potentialSavings).format('$0,0.00')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(analysis.completedAt), 'dd/MM/yyyy HH:mm')}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};