import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Stack,
} from '@mui/material';
import {
  AttachMoney,
  CloudWatch,
  Storage,
  Computer,
  Database,
  Functions,
  ExpandMore,
  PlayArrow,
  CheckCircle,
  Error,
  Info,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ptBR } from 'date-fns/locale';

interface MCPTool {
  id: string;
  name: string;
  description: string;
  category: 'cost' | 'monitoring' | 'storage' | 'compute' | 'database' | 'serverless';
  icon: React.ReactNode;
  parameters?: Array<{
    name: string;
    type: 'string' | 'date' | 'select' | 'number';
    required: boolean;
    options?: string[];
    description: string;
  }>;
}

interface MCPToolsPanelProps {
  isConnected: boolean;
  onExecuteTool: (toolId: string, parameters: Record<string, any>) => Promise<any>;
}

const MCP_TOOLS: MCPTool[] = [
  {
    id: 'get_cost_and_usage',
    name: 'Análise de Custos e Uso',
    description: 'Obter dados detalhados de custos e uso da AWS por período',
    category: 'cost',
    icon: <AttachMoney />,
    parameters: [
      {
        name: 'startDate',
        type: 'date',
        required: true,
        description: 'Data de início da análise',
      },
      {
        name: 'endDate',
        type: 'date',
        required: true,
        description: 'Data de fim da análise',
      },
      {
        name: 'granularity',
        type: 'select',
        required: true,
        options: ['DAILY', 'MONTHLY'],
        description: 'Granularidade dos dados',
      },
    ],
  },
  {
    id: 'get_usage_metrics',
    name: 'Métricas de Uso CloudWatch',
    description: 'Coletar métricas de uso de recursos via CloudWatch',
    category: 'monitoring',
    icon: <CloudWatch />,
    parameters: [
      {
        name: 'metricName',
        type: 'select',
        required: true,
        options: ['CPUUtilization', 'NetworkIn', 'NetworkOut', 'DiskReadOps', 'DiskWriteOps'],
        description: 'Nome da métrica',
      },
      {
        name: 'namespace',
        type: 'select',
        required: true,
        options: ['AWS/EC2', 'AWS/RDS', 'AWS/Lambda', 'AWS/S3'],
        description: 'Namespace da métrica',
      },
      {
        name: 'startTime',
        type: 'date',
        required: true,
        description: 'Início do período',
      },
      {
        name: 'endTime',
        type: 'date',
        required: true,
        description: 'Fim do período',
      },
    ],
  },
  {
    id: 'get_resource_inventory',
    name: 'Inventário de Recursos',
    description: 'Listar todos os recursos AWS da conta',
    category: 'compute',
    icon: <Computer />,
    parameters: [
      {
        name: 'resourceType',
        type: 'select',
        required: false,
        options: ['EC2', 'RDS', 'S3', 'Lambda', 'All'],
        description: 'Tipo de recurso (opcional)',
      },
    ],
  },
  {
    id: 'get_reservation_recommendations',
    name: 'Recomendações de Reserved Instances',
    description: 'Obter recomendações para otimização de custos com RIs',
    category: 'cost',
    icon: <AttachMoney />,
    parameters: [
      {
        name: 'service',
        type: 'select',
        required: true,
        options: ['EC2-Instance', 'RDS', 'ElastiCache', 'Redshift'],
        description: 'Serviço AWS',
      },
      {
        name: 'lookbackPeriodInDays',
        type: 'select',
        required: true,
        options: ['7', '30', '60'],
        description: 'Período de análise (dias)',
      },
    ],
  },
  {
    id: 'get_rightsizing_recommendations',
    name: 'Recomendações de Right Sizing',
    description: 'Identificar recursos subutilizados para otimização',
    category: 'compute',
    icon: <Computer />,
    parameters: [
      {
        name: 'service',
        type: 'select',
        required: true,
        options: ['EC2-Instance', 'RDS'],
        description: 'Serviço para análise',
      },
    ],
  },
];

const getCategoryColor = (category: MCPTool['category']) => {
  switch (category) {
    case 'cost': return 'success';
    case 'monitoring': return 'primary';
    case 'storage': return 'warning';
    case 'compute': return 'info';
    case 'database': return 'secondary';
    case 'serverless': return 'error';
    default: return 'default';
  }
};

const getCategoryLabel = (category: MCPTool['category']) => {
  switch (category) {
    case 'cost': return 'Custos';
    case 'monitoring': return 'Monitoramento';
    case 'storage': return 'Armazenamento';
    case 'compute': return 'Computação';
    case 'database': return 'Banco de Dados';
    case 'serverless': return 'Serverless';
    default: return 'Outros';
  }
};

export default function MCPToolsPanel({ isConnected, onExecuteTool }: MCPToolsPanelProps) {
  const [selectedTool, setSelectedTool] = useState<MCPTool | null>(null);
  const [parameters, setParameters] = useState<Record<string, any>>({});
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<any>(null);
  const [executionError, setExecutionError] = useState<string | null>(null);

  const handleToolSelect = (tool: MCPTool) => {
    setSelectedTool(tool);
    setParameters({});
    setExecutionResult(null);
    setExecutionError(null);
  };

  const handleParameterChange = (paramName: string, value: any) => {
    setParameters(prev => ({
      ...prev,
      [paramName]: value,
    }));
  };

  const handleExecute = async () => {
    if (!selectedTool) return;

    setIsExecuting(true);
    setExecutionError(null);

    try {
      const result = await onExecuteTool(selectedTool.id, parameters);
      setExecutionResult(result);
    } catch (error) {
      setExecutionError(error instanceof Error ? error.message : 'Erro desconhecido');
    } finally {
      setIsExecuting(false);
    }
  };

  const handleClose = () => {
    setSelectedTool(null);
    setParameters({});
    setExecutionResult(null);
    setExecutionError(null);
  };

  const isFormValid = () => {
    if (!selectedTool) return false;
    
    const requiredParams = selectedTool.parameters?.filter(p => p.required) || [];
    return requiredParams.every(param => parameters[param.name] !== undefined && parameters[param.name] !== '');
  };

  const groupedTools = MCP_TOOLS.reduce((acc, tool) => {
    if (!acc[tool.category]) {
      acc[tool.category] = [];
    }
    acc[tool.category].push(tool);
    return acc;
  }, {} as Record<string, MCPTool[]>);

  if (!isConnected) {
    return (
      <Alert severity="warning" sx={{ m: 2 }}>
        <Typography variant="h6" gutterBottom>
          MCP não conectado
        </Typography>
        <Typography>
          Conecte-se ao MCP Server para acessar as ferramentas AWS.
        </Typography>
      </Alert>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
      <Box sx={{ p: 2 }}>
        <Typography variant="h5" gutterBottom>
          Ferramentas AWS via MCP
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Execute análises automatizadas da sua infraestrutura AWS usando Model Context Protocol
        </Typography>

        {Object.entries(groupedTools).map(([category, tools]) => (
          <Accordion key={category} defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Box display="flex" alignItems="center" gap={1}>
                <Chip
                  label={getCategoryLabel(category as MCPTool['category'])}
                  color={getCategoryColor(category as MCPTool['category'])}
                  size="small"
                />
                <Typography variant="h6">
                  {tools.length} ferramenta{tools.length > 1 ? 's' : ''}
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                {tools.map((tool) => (
                  <Grid item xs={12} md={6} lg={4} key={tool.id}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: 4,
                        },
                      }}
                      onClick={() => handleToolSelect(tool)}
                    >
                      <CardContent>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          {tool.icon}
                          <Typography variant="h6" component="div">
                            {tool.name}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          {tool.description}
                        </Typography>
                        <Box mt={2}>
                          <Button
                            variant="outlined"
                            startIcon={<PlayArrow />}
                            size="small"
                            fullWidth
                          >
                            Executar
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}

        {/* Dialog para execução de ferramenta */}
        <Dialog
          open={!!selectedTool}
          onClose={handleClose}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 2 }
          }}
        >
          {selectedTool && (
            <>
              <DialogTitle>
                <Box display="flex" alignItems="center" gap={1}>
                  {selectedTool.icon}
                  <Typography variant="h6">
                    {selectedTool.name}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {selectedTool.description}
                </Typography>
              </DialogTitle>

              <DialogContent>
                <Stack spacing={3} sx={{ mt: 1 }}>
                  {/* Parâmetros */}
                  {selectedTool.parameters?.map((param) => (
                    <Box key={param.name}>
                      {param.type === 'select' ? (
                        <FormControl fullWidth required={param.required}>
                          <InputLabel>{param.description}</InputLabel>
                          <Select
                            value={parameters[param.name] || ''}
                            onChange={(e) => handleParameterChange(param.name, e.target.value)}
                            label={param.description}
                          >
                            {param.options?.map((option) => (
                              <MenuItem key={option} value={option}>
                                {option}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      ) : param.type === 'date' ? (
                        <DatePicker
                          label={param.description}
                          value={parameters[param.name] || null}
                          onChange={(date) => handleParameterChange(param.name, date)}
                          slotProps={{
                            textField: {
                              fullWidth: true,
                              required: param.required,
                            },
                          }}
                        />
                      ) : (
                        <TextField
                          label={param.description}
                          value={parameters[param.name] || ''}
                          onChange={(e) => handleParameterChange(param.name, e.target.value)}
                          fullWidth
                          required={param.required}
                          type={param.type === 'number' ? 'number' : 'text'}
                        />
                      )}
                    </Box>
                  ))}

                  {/* Resultado da execução */}
                  {executionResult && (
                    <Alert severity="success" icon={<CheckCircle />}>
                      <Typography variant="subtitle2" gutterBottom>
                        Execução concluída com sucesso!
                      </Typography>
                      <Box
                        component="pre"
                        sx={{
                          fontSize: '0.75rem',
                          maxHeight: 200,
                          overflow: 'auto',
                          bgcolor: 'grey.50',
                          p: 1,
                          borderRadius: 1,
                          mt: 1,
                        }}
                      >
                        {JSON.stringify(executionResult, null, 2)}
                      </Box>
                    </Alert>
                  )}

                  {/* Erro de execução */}
                  {executionError && (
                    <Alert severity="error" icon={<Error />}>
                      <Typography variant="subtitle2" gutterBottom>
                        Erro na execução
                      </Typography>
                      <Typography variant="body2">
                        {executionError}
                      </Typography>
                    </Alert>
                  )}
                </Stack>
              </DialogContent>

              <DialogActions>
                <Button onClick={handleClose}>
                  Fechar
                </Button>
                <Button
                  onClick={handleExecute}
                  variant="contained"
                  disabled={!isFormValid() || isExecuting}
                  startIcon={isExecuting ? <CircularProgress size={16} /> : <PlayArrow />}
                >
                  {isExecuting ? 'Executando...' : 'Executar'}
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}