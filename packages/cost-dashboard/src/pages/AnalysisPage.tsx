import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Switch,
  FormControlLabel,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import {
  PlayArrow,
  Stop,
  Refresh,
  CloudQueue,
  Assessment,
  Schedule,
  Settings,
  Person,
  DateRange,
  SmartToy,
  CheckCircle,
  Error as ErrorIcon,
  Warning,
  Delete,
  Edit,
  Visibility,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';

import {
  CostAnalyzerAPI,
  Client,
  CostAnalysisRequest,
  CostAnalysisResult,
  formatCurrency,
  formatDate,
} from '../services/api';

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

export const AnalysisPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeStep, setActiveStep] = useState(0);
  const [analysisConfig, setAnalysisConfig] = useState<Partial<CostAnalysisRequest>>({
    dateRange: {
      start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
      end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
    },
    services: [],
    includeForecasting: true,
    aiProvider: 'openai',
  });
  const [runningAnalyses, setRunningAnalyses] = useState<string[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  
  const api = new CostAnalyzerAPI();

  // Fetch clients
  const { data: clients = [], isLoading: loadingClients } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients,
  });

  // Fetch recent analyses
  const { data: recentAnalyses = [], refetch: refetchAnalyses } = useQuery({
    queryKey: ['analyses'],
    queryFn: () => api.getAnalyses(undefined, 10),
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Start analysis mutation
  const startAnalysisMutation = useMutation({
    mutationFn: api.startAnalysis,
    onSuccess: (data) => {
      setRunningAnalyses(prev => [...prev, data.analysisId]);
      toast.success('Análise iniciada com sucesso!');
      setActiveStep(0);
      setAnalysisConfig({
        dateRange: {
          start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
          end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
        },
        services: [],
        includeForecasting: true,
        aiProvider: 'openai',
      });
      refetchAnalyses();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erro ao iniciar análise');
    },
  });

  // Cancel analysis mutation
  const cancelAnalysisMutation = useMutation({
    mutationFn: api.cancelAnalysis,
    onSuccess: (_, analysisId) => {
      setRunningAnalyses(prev => prev.filter(id => id !== analysisId));
      toast.success('Análise cancelada');
      refetchAnalyses();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Erro ao cancelar análise');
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
      toast.error('Selecione um cliente');
      return;
    }

    startAnalysisMutation.mutate(analysisConfig as CostAnalysisRequest);
  };

  const handleCancelAnalysis = (analysisId: string) => {
    cancelAnalysisMutation.mutate(analysisId);
  };

  const handleServiceToggle = (service: string) => {
    setAnalysisConfig(prev => ({
      ...prev,
      services: prev.services?.includes(service)
        ? prev.services.filter(s => s !== service)
        : [...(prev.services || []), service],
    }));
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Selecione o cliente para análise
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Cliente</InputLabel>
              <Select
                value={analysisConfig.clientId || ''}
                onChange={(e) => setAnalysisConfig(prev => ({ ...prev, clientId: e.target.value }))}
                disabled={loadingClients}
              >
                {clients.map((client) => (
                  <MenuItem key={client.id} value={client.id}>
                    <Box>
                      <Typography variant="body1">{client.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {client.awsAccountId} - {client.region}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {analysisConfig.clientId && (
              <Box mt={2}>
                <Alert severity="info">
                  Cliente selecionado: {clients.find(c => c.id === analysisConfig.clientId)?.name}
                </Alert>
              </Box>
            )}
          </Box>
        );

      case 1:
        return (
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Configure o período de análise
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Data Inicial"
                    value={new Date(analysisConfig.dateRange?.start || '')}
                    onChange={(date) => {
                      if (date) {
                        setAnalysisConfig(prev => ({
                          ...prev,
                          dateRange: {
                            ...prev.dateRange!,
                            start: format(date, 'yyyy-MM-dd'),
                          },
                        }));
                      }
                    }}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DatePicker
                    label="Data Final"
                    value={new Date(analysisConfig.dateRange?.end || '')}
                    onChange={(date) => {
                      if (date) {
                        setAnalysisConfig(prev => ({
                          ...prev,
                          dateRange: {
                            ...prev.dateRange!,
                            end: format(date, 'yyyy-MM-dd'),
                          },
                        }));
                      }
                    }}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </Grid>
              </Grid>
              <Box mt={2}>
                <Typography variant="body2" color="text.secondary">
                  Período selecionado: {format(new Date(analysisConfig.dateRange?.start || ''), 'dd/MM/yyyy')} até {format(new Date(analysisConfig.dateRange?.end || ''), 'dd/MM/yyyy')}
                </Typography>
              </Box>
            </Box>
          </LocalizationProvider>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Selecione os serviços AWS para análise
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Deixe vazio para analisar todos os serviços
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {AWS_SERVICES.map((service) => (
                <Chip
                  key={service}
                  label={service}
                  onClick={() => handleServiceToggle(service)}
                  color={analysisConfig.services?.includes(service) ? 'primary' : 'default'}
                  variant={analysisConfig.services?.includes(service) ? 'filled' : 'outlined'}
                  clickable
                />
              ))}
            </Box>
            {analysisConfig.services && analysisConfig.services.length > 0 && (
              <Box mt={2}>
                <Alert severity="info">
                  {analysisConfig.services.length} serviços selecionados
                </Alert>
              </Box>
            )}
          </Box>
        );

      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Configurações de IA
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Provedor de IA</InputLabel>
                  <Select
                    value={analysisConfig.aiProvider || 'openai'}
                    onChange={(e) => setAnalysisConfig(prev => ({ ...prev, aiProvider: e.target.value as 'openai' | 'anthropic' }))}
                  >
                    {AI_PROVIDERS.map((provider) => (
                      <MenuItem key={provider.value} value={provider.value}>
                        <Box>
                          <Typography variant="body1">{provider.label}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {provider.description}
                          </Typography>
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={analysisConfig.includeForecasting || false}
                      onChange={(e) => setAnalysisConfig(prev => ({ ...prev, includeForecasting: e.target.checked }))}
                    />
                  }
                  label="Incluir previsão de custos"
                />
                <Typography variant="body2" color="text.secondary">
                  A IA gerará previsões de custos baseadas nos padrões históricos
                </Typography>
              </Grid>
            </Grid>
          </Box>
        );

      case 4:
        const selectedClient = clients.find(c => c.id === analysisConfig.clientId);
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Revisar configurações
            </Typography>
            <Card variant="outlined">
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Cliente
                    </Typography>
                    <Typography variant="body1">
                      {selectedClient?.name}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Conta AWS
                    </Typography>
                    <Typography variant="body1">
                      {selectedClient?.awsAccountId}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Período
                    </Typography>
                    <Typography variant="body1">
                      {format(new Date(analysisConfig.dateRange?.start || ''), 'dd/MM/yyyy')} - {format(new Date(analysisConfig.dateRange?.end || ''), 'dd/MM/yyyy')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Provedor de IA
                    </Typography>
                    <Typography variant="body1">
                      {AI_PROVIDERS.find(p => p.value === analysisConfig.aiProvider)?.label}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Serviços
                    </Typography>
                    <Typography variant="body1">
                      {analysisConfig.services?.length ? `${analysisConfig.services.length} serviços selecionados` : 'Todos os serviços'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Opções
                    </Typography>
                    <Typography variant="body1">
                      {analysisConfig.includeForecasting ? 'Com previsão de custos' : 'Sem previsão de custos'}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Box>
        );

      default:
        return null;
    }
  };

  const getAnalysisStatusColor = (status: string) => {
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

  const getAnalysisStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle />;
      case 'failed':
        return <ErrorIcon />;
      case 'processing':
        return <CircularProgress size={20} />;
      default:
        return <Schedule />;
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" component="h1" fontWeight="bold" mb={3}>
        Análise de Custos AWS
      </Typography>

      <Grid container spacing={3}>
        {/* Analysis Configuration */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Nova Análise
              </Typography>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((label, index) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                    <StepContent>
                      {getStepContent(index)}
                      <Box mt={2}>
                        <Button
                          disabled={index === 0}
                          onClick={handleBack}
                          sx={{ mr: 1 }}
                        >
                          Voltar
                        </Button>
                        {index === steps.length - 1 ? (
                          <Button
                            variant="contained"
                            onClick={handleStartAnalysis}
                            disabled={startAnalysisMutation.isPending}
                            startIcon={startAnalysisMutation.isPending ? <CircularProgress size={20} /> : <PlayArrow />}
                          >
                            {startAnalysisMutation.isPending ? 'Iniciando...' : 'Iniciar Análise'}
                          </Button>
                        ) : (
                          <Button
                            variant="contained"
                            onClick={handleNext}
                            disabled={
                              (index === 0 && !analysisConfig.clientId) ||
                              (index === 1 && (!analysisConfig.dateRange?.start || !analysisConfig.dateRange?.end))
                            }
                          >
                            Próximo
                          </Button>
                        )}
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Analyses */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Análises Recentes
                </Typography>
                <IconButton onClick={() => refetchAnalyses()} size="small">
                  <Refresh />
                </IconButton>
              </Box>
              <List>
                <AnimatePresence>
                  {recentAnalyses.map((analysis) => (
                    <motion.div
                      key={analysis.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ListItem
                        sx={{
                          border: 1,
                          borderColor: 'grey.200',
                          borderRadius: 1,
                          mb: 1,
                        }}
                      >
                        <ListItemIcon>
                          {getAnalysisStatusIcon(analysis.status)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                              <Typography variant="subtitle2">
                                {clients.find(c => c.id === analysis.clientId)?.name || 'Cliente não encontrado'}
                              </Typography>
                              <Chip
                                label={analysis.status}
                                size="small"
                                color={getAnalysisStatusColor(analysis.status) as any}
                              />
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography variant="caption" display="block">
                                {formatDate(analysis.createdAt)}
                              </Typography>
                              {analysis.status === 'completed' && (
                                <Typography variant="caption" color="success.main">
                                  Economia: {formatCurrency(analysis.potentialSavings)}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                        <Box display="flex" flexDirection="column" gap={0.5}>
                          {analysis.status === 'processing' && runningAnalyses.includes(analysis.id) && (
                            <IconButton
                              size="small"
                              onClick={() => handleCancelAnalysis(analysis.id)}
                              color="error"
                            >
                              <Stop />
                            </IconButton>
                          )}
                          {analysis.status === 'completed' && (
                            <IconButton
                              size="small"
                              onClick={() => {
                                setSelectedAnalysis(analysis.id);
                                setShowResults(true);
                              }}
                              color="primary"
                            >
                              <Visibility />
                            </IconButton>
                          )}
                        </Box>
                      </ListItem>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </List>
              {recentAnalyses.length === 0 && (
                <Box textAlign="center" py={3}>
                  <Typography variant="body2" color="text.secondary">
                    Nenhuma análise encontrada
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Results Dialog */}
      <Dialog
        open={showResults}
        onClose={() => setShowResults(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          Resultados da Análise
        </DialogTitle>
        <DialogContent>
          {selectedAnalysis && (
            <Box>
              <Typography variant="body1">
                Análise ID: {selectedAnalysis}
              </Typography>
              {/* Add detailed results here */}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowResults(false)}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};