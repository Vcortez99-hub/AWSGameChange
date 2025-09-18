import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Button,
  Paper,
  Grid,
  Alert,
  Divider,
  Card,
  CardContent,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  CloudQueue,
  AccountCircle,
  PlaylistAddCheck,
  Assessment,
  CheckCircle,
} from '@mui/icons-material';

import MCPSelector from '../components/MCPSelector';
import AWSAccountSelector from '../components/AWSAccountSelector';
import MCPActionsSelector from '../components/MCPActionsSelector';

interface ExecutionResult {
  actionId: string;
  actionName: string;
  status: 'completed' | 'error';
  duration: number;
  outputs: string[];
  errors?: string[];
}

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

export const MCPDashboard: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedMCP, setSelectedMCP] = useState<string>('');
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [selectedActions, setSelectedActions] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResults, setExecutionResults] = useState<ExecutionResult[]>([]);
  const [executionProgress, setExecutionProgress] = useState(0);

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleReset = () => {
    setActiveStep(0);
    setSelectedMCP('');
    setSelectedAccounts([]);
    setSelectedActions([]);
    setExecutionResults([]);
    setExecutionProgress(0);
  };

  const handleMCPSelect = (mcpId: string) => {
    setSelectedMCP(mcpId);
    if (mcpId && activeStep === 0) {
      setTimeout(() => handleNext(), 500);
    }
  };

  const handleAccountSelect = (accountIds: string[]) => {
    setSelectedAccounts(accountIds);
    if (accountIds.length > 0 && activeStep === 1) {
      setTimeout(() => handleNext(), 500);
    }
  };

  const handleActionsSelect = (actionIds: string[]) => {
    setSelectedActions(actionIds);
  };

  const handleExecuteActions = (actionIds: string[]) => {
    setIsExecuting(true);
    setExecutionProgress(0);
    handleNext();

    // Simular execução das ações
    const totalActions = actionIds.length * selectedAccounts.length;
    let completedActions = 0;

    actionIds.forEach((actionId, actionIndex) => {
      selectedAccounts.forEach((accountId, accountIndex) => {
        setTimeout(() => {
          completedActions++;
          setExecutionProgress((completedActions / totalActions) * 100);

          // Simular resultado da ação
          const result: ExecutionResult = {
            actionId: `${actionId}-${accountId}`,
            actionName: `Ação ${actionIndex + 1} na Conta ${accountIndex + 1}`,
            status: Math.random() > 0.1 ? 'completed' : 'error',
            duration: Math.floor(Math.random() * 300) + 30,
            outputs: [
              'Relatório de análise gerado',
              'Recomendações identificadas',
              'Métricas coletadas'
            ],
            errors: Math.random() > 0.1 ? undefined : ['Erro de conectividade', 'Timeout na API']
          };

          setExecutionResults(prev => [...prev, result]);

          if (completedActions === totalActions) {
            setIsExecuting(false);
          }
        }, (actionIndex * selectedAccounts.length + accountIndex) * 2000 + 1000);
      });
    });
  };

  const canProceedToNext = () => {
    switch (activeStep) {
      case 0:
        return selectedMCP !== '';
      case 1:
        return selectedAccounts.length > 0;
      case 2:
        return selectedActions.length > 0;
      default:
        return false;
    }
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <MCPSelector
            onMCPSelect={handleMCPSelect}
            selectedMCP={selectedMCP}
          />
        );
      case 1:
        return (
          <AWSAccountSelector
            onAccountSelect={() => {}}
            multiSelect={true}
            selectedAccounts={selectedAccounts}
            onMultiAccountSelect={handleAccountSelect}
          />
        );
      case 2:
        return (
          <MCPActionsSelector
            selectedMCP={selectedMCP}
            selectedAccounts={selectedAccounts}
            onActionsSelect={handleActionsSelect}
            onExecuteActions={handleExecuteActions}
          />
        );
      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Execução em Andamento
            </Typography>
            
            {isExecuting && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Progresso da Execução
                </Typography>
                <LinearProgress variant="determinate" value={executionProgress} />
                <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                  {Math.round(executionProgress)}% concluído
                </Typography>
              </Box>
            )}

            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="primary">
                      {executionResults.filter(r => r.status === 'completed').length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ações Concluídas
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="error">
                      {executionResults.filter(r => r.status === 'error').length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Ações com Erro
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" color="info.main">
                      {executionResults.reduce((acc, r) => acc + r.duration, 0)}s
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tempo Total
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {executionResults.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Resultados Detalhados
                </Typography>
                {executionResults.map((result, index) => (
                  <Card key={index} sx={{ mb: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <CheckCircle 
                          color={result.status === 'completed' ? 'success' : 'error'} 
                        />
                        <Typography variant="subtitle1">
                          {result.actionName}
                        </Typography>
                        <Chip 
                          label={`${result.duration}s`} 
                          size="small" 
                          variant="outlined"
                        />
                        <Chip 
                          label={result.status} 
                          size="small"
                          color={result.status === 'completed' ? 'success' : 'error'}
                        />
                      </Box>
                      
                      {result.outputs && (
                        <Box sx={{ mb: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            Outputs:
                          </Typography>
                          <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                            {result.outputs.map((output, i) => (
                              <li key={i}>
                                <Typography variant="body2">{output}</Typography>
                              </li>
                            ))}
                          </ul>
                        </Box>
                      )}
                      
                      {result.errors && (
                        <Box>
                          <Typography variant="caption" color="error">
                            Erros:
                          </Typography>
                          <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                            {result.errors.map((error, i) => (
                              <li key={i}>
                                <Typography variant="body2" color="error">{error}</Typography>
                              </li>
                            ))}
                          </ul>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}

            {!isExecuting && executionResults.length > 0 && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Execução concluída! Todos os resultados foram processados.
              </Alert>
            )}
          </Box>
        );
      default:
        return 'Passo desconhecido';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          MCP AWS Assessment Platform
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Sistema SaaS integrado com Model Context Protocols para análise automatizada de infraestrutura AWS
        </Typography>
      </Box>

      <Alert severity="info" sx={{ mb: 4 }}>
        <strong>Bem-vindo ao futuro dos assessments AWS!</strong> 
        Este sistema utiliza MCPs especializados para executar análises completas e automatizadas 
        da sua infraestrutura AWS em minutos, não semanas.
      </Alert>

      <Paper sx={{ p: 3 }}>
        <Stepper activeStep={activeStep} orientation="vertical">
          {steps.map((step, index) => (
            <Step key={step.label}>
              <StepLabel
                optional={
                  index === steps.length - 1 ? (
                    <Typography variant="caption">Último passo</Typography>
                  ) : null
                }
                icon={step.icon}
              >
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
                        disabled={!canProceedToNext()}
                      >
                        {index === steps.length - 1 ? 'Finalizar' : 'Continuar'}
                      </Button>
                    )}
                    <Button
                      disabled={index === 0}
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
        
        {activeStep === steps.length && (
          <Paper square elevation={0} sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Assessment Concluído!
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              Todas as análises foram executadas com sucesso. 
              Você pode visualizar os relatórios detalhados ou iniciar um novo assessment.
            </Typography>
            <Button onClick={handleReset} sx={{ mt: 1, mr: 1 }}>
              Novo Assessment
            </Button>
            <Button variant="contained" sx={{ mt: 1, mr: 1 }}>
              Ver Relatórios
            </Button>
          </Paper>
        )}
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
                <Typography variant="body2" fontWeight="bold">{selectedMCP}</Typography>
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
    </Container>
  );
};

export default MCPDashboard;