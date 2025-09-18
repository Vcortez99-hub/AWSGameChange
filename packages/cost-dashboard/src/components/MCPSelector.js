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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MCPSelector = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const availableMCPs = [
    {
        id: 'security-analyzer',
        name: 'Security Analyzer MCP',
        description: 'Análise completa de segurança AWS com verificação de vulnerabilidades, compliance e best practices',
        icon: <icons_material_1.Security color="error"/>,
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
        icon: <icons_material_1.AttachMoney color="success"/>,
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
        icon: <icons_material_1.Speed color="primary"/>,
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
        icon: <icons_material_1.Assessment color="warning"/>,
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
        icon: <icons_material_1.Architecture color="info"/>,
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
const MCPSelector = ({ onMCPSelect, selectedMCP }) => {
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [mcpServices, setMcpServices] = (0, react_1.useState)(availableMCPs);
    const handleMCPChange = (mcpId) => {
        setLoading(true);
        onMCPSelect(mcpId);
        // Simular carregamento
        setTimeout(() => {
            setLoading(false);
        }, 1000);
    };
    const selectedMCPData = mcpServices.find(mcp => mcp.id === selectedMCP);
    return (<material_1.Box>
      <material_1.Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <icons_material_1.Cloud color="primary"/>
        Selecionar MCP (Model Context Protocol)
      </material_1.Typography>
      
      <material_1.Alert severity="info" sx={{ mb: 3 }}>
        Escolha o MCP especializado para executar análises específicas na sua infraestrutura AWS
      </material_1.Alert>

      <material_1.FormControl fullWidth sx={{ mb: 3 }}>
        <material_1.InputLabel>MCP Service</material_1.InputLabel>
        <material_1.Select value={selectedMCP || ''} onChange={(e) => handleMCPChange(e.target.value)} disabled={loading}>
          {mcpServices.map((mcp) => (<material_1.MenuItem key={mcp.id} value={mcp.id}>
              <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                <material_1.Avatar sx={{ bgcolor: categoryColors[mcp.category], width: 32, height: 32 }}>
                  {mcp.icon}
                </material_1.Avatar>
                <material_1.Box sx={{ flex: 1 }}>
                  <material_1.Typography variant="subtitle2">{mcp.name}</material_1.Typography>
                  <material_1.Typography variant="caption" color="text.secondary">
                    {mcp.description}
                  </material_1.Typography>
                </material_1.Box>
                <material_1.Chip label={mcp.category} size="small" sx={{
                bgcolor: categoryColors[mcp.category],
                color: 'white',
                textTransform: 'capitalize'
            }}/>
              </material_1.Box>
            </material_1.MenuItem>))}
        </material_1.Select>
      </material_1.FormControl>

      {loading && (<material_1.Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <material_1.CircularProgress />
          <material_1.Typography variant="body2" sx={{ ml: 2 }}>
            Carregando MCP selecionado...
          </material_1.Typography>
        </material_1.Box>)}

      {selectedMCPData && !loading && (<material_1.Card sx={{ mt: 2 }}>
          <material_1.CardContent>
            <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <material_1.Avatar sx={{ bgcolor: categoryColors[selectedMCPData.category], width: 48, height: 48 }}>
                {selectedMCPData.icon}
              </material_1.Avatar>
              <material_1.Box sx={{ flex: 1 }}>
                <material_1.Typography variant="h6">{selectedMCPData.name}</material_1.Typography>
                <material_1.Typography variant="body2" color="text.secondary">
                  {selectedMCPData.description}
                </material_1.Typography>
              </material_1.Box>
              <material_1.Chip label={`Status: ${selectedMCPData.status}`} color={selectedMCPData.status === 'active' ? 'success' : 'default'} variant="outlined"/>
            </material_1.Box>
            
            <material_1.Divider sx={{ my: 2 }}/>
            
            <material_1.Typography variant="subtitle2" gutterBottom>
              Capacidades Disponíveis:
            </material_1.Typography>
            <material_1.Grid container spacing={1}>
              {selectedMCPData.capabilities.map((capability, index) => (<material_1.Grid item xs={12} sm={6} md={4} key={index}>
                  <material_1.Chip label={capability} variant="outlined" size="small" sx={{ width: '100%', justifyContent: 'flex-start' }}/>
                </material_1.Grid>))}
            </material_1.Grid>
          </material_1.CardContent>
        </material_1.Card>)}
    </material_1.Box>);
};
exports.MCPSelector = MCPSelector;
exports.default = exports.MCPSelector;
//# sourceMappingURL=MCPSelector.js.map