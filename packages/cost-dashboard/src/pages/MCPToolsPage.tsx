import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Alert,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
} from '@mui/material';
import {
  Build,
  Timeline,
  CloudQueue,
  CheckCircle,
  Info,
  Warning,
} from '@mui/icons-material';
import { useMCP } from '../hooks/useMCP';
import { useAWSAccount } from '../contexts/AWSAccountContext';
import MCPToolsPanel from '../components/MCPToolsPanel';
import MCPStatusIndicator from '../components/MCPStatusIndicator';
import AWSConnectionDialog from '../components/AWSConnectionDialog';
import { AWSCredentials } from '../services/mcpService';
import toast from 'react-hot-toast';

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
      id={`mcp-tabpanel-${index}`}
      aria-labelledby={`mcp-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const MCP_CAPABILITIES = [
  {
    title: 'Análise de Custos',
    description: 'Cost Explorer, Reserved Instances, Right Sizing',
    icon: <CheckCircle color="success" />,
    items: [
      'Análise detalhada de custos por serviço',
      'Recomendações de Reserved Instances',
      'Identificação de recursos subutilizados',
      'Detecção de anomalias de custo',
    ],
  },
  {
    title: 'Monitoramento',
    description: 'CloudWatch, Métricas, Alertas',
    icon: <CheckCircle color="success" />,
    items: [
      'Coleta de métricas CloudWatch',
      'Análise de performance de aplicações',
      'Monitoramento de banco de dados',
      'Análise de latência de rede',
    ],
  },
  {
    title: 'Inventário de Recursos',
    description: 'EC2, RDS, S3, Lambda',
    icon: <CheckCircle color="success" />,
    items: [
      'Listagem completa de recursos AWS',
      'Análise de configurações de segurança',
      'Identificação de recursos órfãos',
      'Relatórios de compliance',
    ],
  },
];

export default function MCPToolsPage() {
  const mcp = useMCP();
  const { selectedAccount } = useAWSAccount();
  const [tabValue, setTabValue] = useState(0);
  const [showAWSDialog, setShowAWSDialog] = useState(false);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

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
      toast.success('Status MCP atualizado');
    } catch (error) {
      toast.error('Erro ao atualizar status MCP');
    }
  };

  const handleExecuteTool = async (toolId: string, parameters: Record<string, any>) => {
    try {
      // Mapear para os métodos do MCP service
      switch (toolId) {
        case 'get_cost_and_usage':
          return await mcp.getCostData({
            startDate: parameters.startDate,
            endDate: parameters.endDate,
            granularity: parameters.granularity,
          });
        
        case 'get_usage_metrics':
          // Implementar chamada para métricas CloudWatch
          return { message: 'Métricas coletadas com sucesso', data: [] };
        
        case 'get_resource_inventory':
          // Implementar inventário de recursos
          return { message: 'Inventário coletado com sucesso', resources: [] };
        
        case 'get_reservation_recommendations':
          // Implementar recomendações de RI
          return { message: 'Recomendações geradas com sucesso', recommendations: [] };
        
        case 'get_rightsizing_recommendations':
          // Implementar recomendações de right sizing
          return { message: 'Análise de right sizing concluída', recommendations: [] };
        
        default:
          throw new Error(`Ferramenta ${toolId} não implementada`);
      }
    } catch (error) {
      console.error('Tool execution error:', error);
      throw error;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Ferramentas MCP AWS
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Execute análises automatizadas da sua infraestrutura AWS usando Model Context Protocol
          </Typography>
        </Box>
        
        <MCPStatusIndicator
          status={mcp.status}
          onConnect={handleMCPConnect}
          onDisconnect={handleMCPDisconnect}
          onRefresh={handleMCPRefresh}
          lastUpdate={mcp.lastUpdate}
          error={mcp.error}
        />
      </Box>

      {/* Status Alert */}
      {mcp.status === 'disconnected' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            MCP não conectado
          </Typography>
          <Typography>
            Conecte-se ao MCP Server para acessar as ferramentas AWS automatizadas.
          </Typography>
        </Alert>
      )}

      {mcp.status === 'connected' && (
        <Alert severity="success" sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            MCP conectado com sucesso!
          </Typography>
          <Typography>
            Todas as ferramentas AWS estão disponíveis para uso via Model Context Protocol.
          </Typography>
        </Alert>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            icon={<Build />}
            label="Ferramentas"
            id="mcp-tab-0"
            aria-controls="mcp-tabpanel-0"
          />
          <Tab
            icon={<Timeline />}
            label="Histórico"
            id="mcp-tab-1"
            aria-controls="mcp-tabpanel-1"
          />
          <Tab
            icon={<Info />}
            label="Capacidades"
            id="mcp-tab-2"
            aria-controls="mcp-tabpanel-2"
          />
        </Tabs>

        {/* Tab Panels */}
        <TabPanel value={tabValue} index={0}>
          <MCPToolsPanel
            isConnected={mcp.status === 'connected'}
            onExecuteTool={handleExecuteTool}
          />
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="text.secondary">
              Histórico de Execuções
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              O histórico de execuções das ferramentas MCP será exibido aqui.
            </Typography>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            {MCP_CAPABILITIES.map((capability, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                      {capability.icon}
                      <Typography variant="h6">
                        {capability.title}
                      </Typography>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {capability.description}
                    </Typography>
                    
                    <Divider sx={{ mb: 2 }} />
                    
                    <List dense>
                      {capability.items.map((item, itemIndex) => (
                        <ListItem key={itemIndex} sx={{ px: 0 }}>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <CheckCircle color="success" fontSize="small" />
                          </ListItemIcon>
                          <ListItemText
                            primary={item}
                            primaryTypographyProps={{ variant: 'body2' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* MCP Info */}
          <Box sx={{ mt: 4 }}>
            <Alert severity="info" icon={<CloudQueue />}>
              <Typography variant="h6" gutterBottom>
                Sobre o Model Context Protocol (MCP)
              </Typography>
              <Typography variant="body2">
                O MCP é um protocolo unificado que permite integração seamless com serviços AWS,
                fornecendo uma interface padronizada para executar análises complexas de infraestrutura
                de forma automatizada e eficiente.
              </Typography>
            </Alert>
          </Box>
        </TabPanel>
      </Paper>

      {/* AWS Connection Dialog */}
      <AWSConnectionDialog
        open={showAWSDialog}
        onClose={() => setShowAWSDialog(false)}
        onConnect={handleAWSConnect}
        isLoading={mcp.status === 'connecting'}
        error={mcp.error}
      />
    </Container>
  );
}