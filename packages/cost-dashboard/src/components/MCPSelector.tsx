import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Security,
  AttachMoney,
  Speed,
  Assessment,
  Architecture,
  Cloud,
} from '@mui/icons-material';

interface MCPService {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: 'security' | 'cost' | 'performance' | 'compliance' | 'architecture';
  status: 'active' | 'inactive' | 'loading';
  capabilities: string[];
}

interface MCPSelectorProps {
  onMCPSelect: (mcpId: string) => void;
  selectedMCP?: string;
}

const availableMCPs: MCPService[] = [
  {
    id: 'security-analyzer',
    name: 'Security Analyzer MCP',
    description: 'Análise completa de segurança AWS com verificação de vulnerabilidades, compliance e best practices',
    icon: <Security color="error" />,
    category: 'security',
    status: 'active',
    capabilities: [
      'Análise de IAM Policies',
      'Security Groups Audit',
      'Compliance LGPD/GDPR',
      'Vulnerability Assessment',
      'Access Key Rotation',
      'Encryption Verification'
    ]
  },
  {
    id: 'cost-optimizer',
    name: 'Cost Optimizer MCP',
    description: 'Otimização de custos AWS com identificação de recursos subutilizados e recomendações de economia',
    icon: <AttachMoney color="success" />,
    category: 'cost',
    status: 'active',
    capabilities: [
      'Right Sizing Analysis',
      'Reserved Instances Optimization',
      'Unused Resources Detection',
      'Cost Anomaly Detection',
      'Budget Recommendations',
      'Savings Plans Analysis'
    ]
  },
  {
    id: 'performance-monitor',
    name: 'Performance Monitor MCP',
    description: 'Monitoramento de performance com análise de métricas, alertas e otimizações de recursos',
    icon: <Speed color="primary" />,
    category: 'performance',
    status: 'active',
    capabilities: [
      'CloudWatch Metrics Analysis',
      'Application Performance Monitoring',
      'Database Performance Tuning',
      'Network Latency Analysis',
      'Auto Scaling Optimization',
      'Load Balancer Health Check'
    ]
  },
  {
    id: 'compliance-auditor',
    name: 'Compliance Auditor MCP',
    description: 'Auditoria de compliance com verificação automática de frameworks regulatórios',
    icon: <Assessment color="warning" />,
    category: 'compliance',
    status: 'active',
    capabilities: [
      'SOC 2 Compliance',
      'PCI DSS Verification',
      'HIPAA Assessment',
      'ISO 27001 Audit',
      'LGPD Compliance',
      'CIS Benchmarks'
    ]
  },
  {
    id: 'architecture-reviewer',
    name: 'Architecture Reviewer MCP',
    description: 'Revisão de arquitetura AWS com análise de Well-Architected Framework e recomendações',
    icon: <Architecture color="info" />,
    category: 'architecture',
    status: 'active',
    capabilities: [
      'Well-Architected Review',
      'Disaster Recovery Planning',
      'High Availability Analysis',
      'Scalability Assessment',
      'Multi-Region Strategy',
      'Microservices Architecture'
    ]
  }
];

const categoryColors = {
  security: '#f44336',
  cost: '#4caf50',
  performance: '#2196f3',
  compliance: '#ff9800',
  architecture: '#9c27b0'
};

export const MCPSelector: React.FC<MCPSelectorProps> = ({ onMCPSelect, selectedMCP }) => {
  const [loading, setLoading] = useState(false);
  const [mcpServices, setMcpServices] = useState<MCPService[]>(availableMCPs);

  const handleMCPChange = (mcpId: string) => {
    setLoading(true);
    onMCPSelect(mcpId);
    
    // Simular carregamento
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  const selectedMCPData = mcpServices.find(mcp => mcp.id === selectedMCP);

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Cloud color="primary" />
        Selecionar MCP (Model Context Protocol)
      </Typography>
      
      <Alert severity="info" sx={{ mb: 3 }}>
        Escolha o MCP especializado para executar análises específicas na sua infraestrutura AWS
      </Alert>

      <FormControl fullWidth sx={{ mb: 3 }}>
        <InputLabel>MCP Service</InputLabel>
        <Select
          value={selectedMCP || ''}
          onChange={(e) => handleMCPChange(e.target.value)}
          disabled={loading}
        >
          {mcpServices.map((mcp) => (
            <MenuItem key={mcp.id} value={mcp.id}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                <Avatar sx={{ bgcolor: categoryColors[mcp.category], width: 32, height: 32 }}>
                  {mcp.icon}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2">{mcp.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {mcp.description}
                  </Typography>
                </Box>
                <Chip 
                  label={mcp.category} 
                  size="small" 
                  sx={{ 
                    bgcolor: categoryColors[mcp.category], 
                    color: 'white',
                    textTransform: 'capitalize'
                  }} 
                />
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <CircularProgress />
          <Typography variant="body2" sx={{ ml: 2 }}>
            Carregando MCP selecionado...
          </Typography>
        </Box>
      )}

      {selectedMCPData && !loading && (
        <Card sx={{ mt: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ bgcolor: categoryColors[selectedMCPData.category], width: 48, height: 48 }}>
                {selectedMCPData.icon}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6">{selectedMCPData.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedMCPData.description}
                </Typography>
              </Box>
              <Chip 
                label={`Status: ${selectedMCPData.status}`} 
                color={selectedMCPData.status === 'active' ? 'success' : 'default'}
                variant="outlined"
              />
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Typography variant="subtitle2" gutterBottom>
              Capacidades Disponíveis:
            </Typography>
            <Grid container spacing={1}>
              {selectedMCPData.capabilities.map((capability, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <Chip 
                    label={capability} 
                    variant="outlined" 
                    size="small"
                    sx={{ width: '100%', justifyContent: 'flex-start' }}
                  />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default MCPSelector;