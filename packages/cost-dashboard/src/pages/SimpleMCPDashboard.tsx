import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Alert,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  CloudQueue,
  AccountCircle,
  PlaylistAddCheck,
  Assessment,
  Security,
  AttachMoney,
  Speed,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useClient } from '../contexts/ClientContext';
import { useMCP } from '../hooks/useMCP';
import AWSConnectionDialog from '../components/AWSConnectionDialog';
import MCPStatusIndicator from '../components/MCPStatusIndicator';
import { AWSCredentials } from '../services/mcpService';

const steps = [
  {
    label: 'Selecionar MCP',
    description: 'Escolha o Model Context Protocol especializado para sua análise',
    icon: <CloudQueue />
  },
  {
    label: 'Selecionar Contas AWS',
    description: 'Defina as contas AWS onde as análises serão executadas',
    icon: <AccountCircle />
  },
  {
    label: 'Configurar Ações',
    description: 'Selecione as ações específicas que deseja executar',
    icon: <PlaylistAddCheck />
  },
  {
    label: 'Executar e Monitorar',
    description: 'Acompanhe a execução e visualize os resultados',
    icon: <Assessment />
  }
];

const mcpOptions = [
  { id: 'security-analyzer', name: 'Security Analyzer MCP', icon: <Security color="error" /> },
  { id: 'cost-optimizer', name: 'Cost Optimizer MCP', icon: <AttachMoney color="success" /> },
  { id: 'performance-monitor', name: 'Performance Monitor MCP', icon: <Speed color="primary" /> },
];

const awsAccounts = [
  { id: 'prod-001', name: 'Produção Principal', region: 'us-east-1' },
  { id: 'dev-002', name: 'Desenvolvimento', region: 'us-west-2' },
  { id: 'staging-003', name: 'Staging', region: 'eu-west-1' },
];

const actionsByMCP = {
  'security-analyzer': [
    'Análise de IAM Policies',
    'Security Groups Audit',
    'Compliance LGPD/GDPR',
    'Vulnerability Assessment'
  ],
  'cost-optimizer': [
    'Right Sizing Analysis',
    'Reserved Instances Optimization',
    'Unused Resources Detection',
    'Cost Anomaly Detection'
  ],
  'performance-monitor': [
    'CloudWatch Metrics Analysis',
    'Application Performance Monitoring',
    'Database Performance Tuning',
    'Network Latency Analysis'
  ]
};

export const SimpleMCPDashboard: React.FC = () => {
  const { clients, selectedClient, selectClient } = useClient();
  const mcp = useMCP();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedMCP, setSelectedMCP] = useState('');
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionProgress, setExecutionProgress] = useState(0);
  const [showClientDialog, setShowClientDialog] = useState(false);
  const [showAWSDialog, setShowAWSDialog] = useState(false);

  // Verificar se há cliente selecionado ao carregar
  useEffect(() => {
    if (!selectedClient && clients.length > 0) {
      setShowClientDialog(true);
    }
  }, [selectedClient, clients]);

  const handleClientSelect = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      selectClient(client);
      setShowClientDialog(false);
      toast.success(`Cliente ${client.name} selecionado!`);
    }
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleMCPChange = (mcpId: string) => {
    setSelectedMCP(mcpId);
    setSelectedActions([]); // Reset actions when MCP changes
  };

  const handleAccountToggle = (accountId: string) => {
    setSelectedAccounts(prev => 
      prev.includes(accountId) 
        ? prev.filter(id => id !== accountId)
        : [...prev, accountId]
    );
  };

  const handleActionToggle = (action: string) => {
    setSelectedActions(prev => 
      prev.includes(action) 
        ? prev.filter(a => a !== action)
        : [...prev, action]
    );
  };

  const handleExecute = () => {
    setIsExecuting(true);
    setExecutionProgress(0);
    handleNext();

    // Simular execução
    const interval = setInterval(() => {
      setExecutionProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExecuting(false);
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  // Handlers para MCP
  const handleAWSConnect = async (credentials: AWSCredentials) => {
    try {
      await mcp.initializeAWS(credentials);
      setShowAWSDialog(false);
      toast.success('Conectado à AWS via MCP com sucesso!');
    } catch (error) {
      toast.error('Erro ao conectar à AWS via MCP');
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
      toast.success('Desconectado do MCP');
    } catch (error) {
      toast.error('Erro ao desconectar do MCP');
    }
  };

  const handleMCPRefresh = async () => {
    try {
      // Implementar refresh se necessário
      toast.success('Status MCP atualizado');
    } catch (error) {
      toast.error('Erro ao atualizar status MCP');
    }
  };

  const canProceedToNext = () => {
    switch (activeStep) {
      case 0: return selectedMCP !== '';
      case 1: return selectedAccounts.length > 0;
      case 2: return selectedActions.length > 0;
      default: return false;
    }
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Selecione um MCP</InputLabel>
              <Select
                value={selectedMCP}
                label="Selecione um MCP"
                onChange={(e) => handleMCPChange(e.target.value)}
              >
                {mcpOptions.map((mcp) => (
                  <MenuItem key={mcp.id} value={mcp.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {mcp.icon}
                      {mcp.name}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedMCP && (
              <Alert severity="success">
                MCP selecionado: {mcpOptions.find(m => m.id === selectedMCP)?.name}
              </Alert>
            )}
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Selecione as Contas AWS
            </Typography>
            <FormGroup>
              {awsAccounts.map((account) => (
                <FormControlLabel
                  key={account.id}
                  control={
                    <Checkbox
                      checked={selectedAccounts.includes(account.id)}
                      onChange={() => handleAccountToggle(account.id)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body1">{account.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {account.region}
                      </Typography>
                    </Box>
                  }
                />
              ))}
            </FormGroup>

            {selectedAccounts.length > 0 && (
              <Alert severity="info" sx={{ mt: 2 }}>
                {selectedAccounts.length} conta(s) selecionada(s)
              </Alert>
            )}
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Selecione as Ações para Executar
            </Typography>
            {selectedMCP && (
              <FormGroup>
                {actionsByMCP[selectedMCP as keyof typeof actionsByMCP]?.map((action) => (
                  <FormControlLabel
                    key={action}
                    control={
                      <Checkbox
                        checked={selectedActions.includes(action)}
                        onChange={() => handleActionToggle(action)}
                      />
                    }
                    label={action}
                  />
                ))}
              </FormGroup>
            )}

            {selectedActions.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Ações selecionadas:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedActions.map((action) => (
                    <Chip key={action} label={action} size="small" />
                  ))}
                </Box>
              </Box>
            )}

            {selectedActions.length > 0 && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleExecute}
                sx={{ mt: 3 }}
                startIcon={<PlaylistAddCheck />}
              >
                Executar Ações Selecionadas
              </Button>
            )}
          </Box>
        );

      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Execução em Andamento
            </Typography>
            
            <LinearProgress 
              variant="determinate" 
              value={executionProgress} 
              sx={{ mb: 2 }}
            />
            
            <Typography variant="body2" color="text.secondary">
              {executionProgress}% concluído
            </Typography>

            {executionProgress === 100 && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Execução concluída com sucesso!
              </Alert>
            )}

            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="primary">
                      {selectedActions.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ações Executadas
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="success.main">
                      {selectedAccounts.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Contas Processadas
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="info.main">
                      {Math.round(executionProgress / 10)}s
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tempo Decorrido
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        );

      default:
        return 'Passo desconhecido';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            MCP AWS Assessment Platform
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Sistema SaaS integrado com Model Context Protocols para análise automatizada de infraestrutura AWS
          </Typography>
        </Box>
        
        {/* Status MCP */}
        <MCPStatusIndicator
          status={mcp.status}
          onConnect={handleMCPConnect}
          onDisconnect={handleMCPDisconnect}
          onRefresh={handleMCPRefresh}
          lastUpdate={mcp.lastUpdate}
          error={mcp.error}
        />
      </Box>
        
      {selectedClient && (
        <Alert severity="success" sx={{ mt: 2 }}>
          <strong>Cliente Selecionado:</strong> {selectedClient.name} - {selectedClient.company}
          <br />
          <Typography variant="caption">
            Conta AWS: {selectedClient.awsAccountId} | Região: {selectedClient.awsRegion}
          </Typography>
        </Alert>
      )}

      {!selectedClient ? (
        <Alert severity="warning" sx={{ mb: 4 }}>
          <strong>Selecione um cliente</strong> para iniciar o MCP Assessment.
        </Alert>
      ) : (
        <Alert severity="info" sx={{ mb: 4 }}>
          <strong>Bem-vindo ao futuro dos assessments AWS!</strong> 
          Este sistema utiliza MCPs especializados para executar análises completas e automatizadas 
          da sua infraestrutura AWS em minutos, não semanas.
        </Alert>
      )}

      <Paper sx={{ p: 3 }} style={{ opacity: selectedClient ? 1 : 0.5, pointerEvents: selectedClient ? 'auto' : 'none' }}>
        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel icon={step.icon}>
                {step.label}
              </StepLabel>
              <StepContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {step.description}
                </Typography>
                
                {getStepContent(index)}
                
                <Box sx={{ mb: 2, mt: 3 }}>
                  <div>
                    {index < 3 && (
                      <Button
                        variant="contained"
                        onClick={handleNext}
                        sx={{ mt: 1, mr: 1 }}
                        disabled={!canProceedToNext() || !selectedClient}
                      >
                        {index === steps.length - 1 ? 'Finalizar' : 'Continuar'}
                      </Button>
                    )}
                    <Button
                      disabled={index === 0 || !selectedClient}
                      onClick={handleBack}
                      sx={{ mt: 1, mr: 1 }}
                    >
                      Voltar
                    </Button>
                  </div>
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {/* Resumo lateral */}
      {(selectedMCP || selectedAccounts.length > 0 || selectedActions.length > 0) && (
        <Paper sx={{ p: 3, mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Resumo da Configuração
          </Typography>
          <Grid container spacing={2}>
            {selectedMCP && (
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">MCP Selecionado</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {mcpOptions.find(m => m.id === selectedMCP)?.name}
                </Typography>
              </Grid>
            )}
            {selectedAccounts.length > 0 && (
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">Contas AWS</Typography>
                <Typography variant="body2" fontWeight="bold">{selectedAccounts.length} contas</Typography>
              </Grid>
            )}
            {selectedActions.length > 0 && (
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" color="text.secondary">Ações Configuradas</Typography>
                <Typography variant="body2" fontWeight="bold">{selectedActions.length} ações</Typography>
              </Grid>
            )}
          </Grid>
        </Paper>
      )}

      {/* Diálogo de Seleção de Cliente */}
      <Dialog open={showClientDialog} onClose={() => {}} maxWidth="sm" fullWidth>
        <DialogTitle>Selecionar Cliente</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Selecione um cliente para realizar o MCP Assessment:
          </Typography>
          {clients.length === 0 ? (
            <Alert severity="warning">
              Nenhum cliente cadastrado. Vá para a página de Clientes para cadastrar um novo cliente.
            </Alert>
          ) : (
            <FormControl fullWidth>
              <InputLabel>Cliente</InputLabel>
              <Select
                value=""
                label="Cliente"
                onChange={(e) => handleClientSelect(e.target.value)}
              >
                {clients.map((client) => (
                  <MenuItem key={client.id} value={client.id}>
                    {client.name} - {client.company}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </DialogContent>
        <DialogActions>
          {clients.length === 0 && (
            <Button onClick={() => window.location.href = '/clients'} variant="contained">
              Ir para Clientes
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Diálogo de Conexão AWS */}
      <AWSConnectionDialog
        open={showAWSDialog}
        onClose={() => setShowAWSDialog(false)}
        onConnect={handleAWSConnect}
        isLoading={mcp.status === 'connecting'}
        error={mcp.error}
      />
    </Container>
  );
};

export default SimpleMCPDashboard;