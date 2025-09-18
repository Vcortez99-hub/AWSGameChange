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
exports.default = AWSConnectionDialog;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const AWS_REGIONS = [
    { value: 'us-east-1', label: 'US East (N. Virginia)' },
    { value: 'us-east-2', label: 'US East (Ohio)' },
    { value: 'us-west-1', label: 'US West (N. California)' },
    { value: 'us-west-2', label: 'US West (Oregon)' },
    { value: 'eu-west-1', label: 'Europe (Ireland)' },
    { value: 'eu-west-2', label: 'Europe (London)' },
    { value: 'eu-central-1', label: 'Europe (Frankfurt)' },
    { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
    { value: 'ap-southeast-2', label: 'Asia Pacific (Sydney)' },
    { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)' },
];
function AWSConnectionDialog({ open, onClose, onConnect, isLoading = false, error = null, }) {
    const [credentials, setCredentials] = (0, react_1.useState)({
        accessKeyId: '',
        secretAccessKey: '',
        region: 'us-east-1',
        sessionToken: '',
    });
    const [showSessionToken, setShowSessionToken] = (0, react_1.useState)(false);
    const handleInputChange = (field) => (event) => {
        setCredentials(prev => ({
            ...prev,
            [field]: event.target.value,
        }));
    };
    const handleRegionChange = (event) => {
        setCredentials(prev => ({
            ...prev,
            region: event.target.value,
        }));
    };
    const handleConnect = async () => {
        if (!credentials.accessKeyId || !credentials.secretAccessKey || !credentials.region) {
            return;
        }
        const finalCredentials = {
            ...credentials,
            sessionToken: showSessionToken ? credentials.sessionToken : undefined,
        };
        await onConnect(finalCredentials);
    };
    const handleClose = () => {
        if (!isLoading) {
            onClose();
        }
    };
    const isFormValid = credentials.accessKeyId && credentials.secretAccessKey && credentials.region;
    return (<material_1.Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{
            sx: {
                borderRadius: 2,
                boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            },
        }}>
      <material_1.DialogTitle sx={{ pb: 1 }}>
        <material_1.Box display="flex" alignItems="center" gap={2}>
          <icons_material_1.CloudOutlined color="primary"/>
          <material_1.Typography variant="h6" component="div">
            Conectar à AWS via MCP
          </material_1.Typography>
        </material_1.Box>
        <material_1.Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Configure suas credenciais AWS para análise automatizada via Model Context Protocol
        </material_1.Typography>
      </material_1.DialogTitle>

      <material_1.DialogContent sx={{ pt: 2 }}>
        <material_1.Stack spacing={3}>
          {/* Informações de Segurança */}
          <material_1.Alert severity="info" icon={<icons_material_1.SecurityOutlined />} sx={{ borderRadius: 1 }}>
            <material_1.Typography variant="body2">
              <strong>Segurança:</strong> Suas credenciais são processadas localmente via MCP e não são armazenadas permanentemente.
            </material_1.Typography>
          </material_1.Alert>

          {/* Campos de Credenciais */}
          <material_1.TextField label="Access Key ID" value={credentials.accessKeyId} onChange={handleInputChange('accessKeyId')} fullWidth required placeholder="AKIA..." disabled={isLoading}/>

          <material_1.TextField label="Secret Access Key" type="password" value={credentials.secretAccessKey} onChange={handleInputChange('secretAccessKey')} fullWidth required disabled={isLoading}/>

          <material_1.FormControl fullWidth required>
            <material_1.InputLabel>Região AWS</material_1.InputLabel>
            <material_1.Select value={credentials.region} onChange={handleRegionChange} label="Região AWS" disabled={isLoading}>
              {AWS_REGIONS.map((region) => (<material_1.MenuItem key={region.value} value={region.value}>
                  {region.label}
                </material_1.MenuItem>))}
            </material_1.Select>
          </material_1.FormControl>

          {/* Session Token (Opcional) */}
          <material_1.Box>
            <material_1.Box display="flex" alignItems="center" gap={1} mb={1}>
              <material_1.Typography variant="body2" color="text.secondary">
                Session Token (Opcional)
              </material_1.Typography>
              <material_1.Chip label={showSessionToken ? 'Habilitado' : 'Desabilitado'} size="small" color={showSessionToken ? 'primary' : 'default'} onClick={() => setShowSessionToken(!showSessionToken)} sx={{ cursor: 'pointer' }}/>
            </material_1.Box>
            
            {showSessionToken && (<material_1.TextField label="Session Token" value={credentials.sessionToken} onChange={handleInputChange('sessionToken')} fullWidth multiline rows={2} placeholder="Para credenciais temporárias (STS)" disabled={isLoading}/>)}
          </material_1.Box>

          {/* Recursos MCP Disponíveis */}
          <material_1.Box>
            <material_1.Typography variant="subtitle2" gutterBottom>
              Recursos MCP Disponíveis:
            </material_1.Typography>
            <material_1.Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              <material_1.Chip icon={<icons_material_1.CheckCircleOutlined />} label="Cost Explorer" size="small"/>
              <material_1.Chip icon={<icons_material_1.CheckCircleOutlined />} label="CloudWatch" size="small"/>
              <material_1.Chip icon={<icons_material_1.CheckCircleOutlined />} label="EC2 Analysis" size="small"/>
              <material_1.Chip icon={<icons_material_1.CheckCircleOutlined />} label="S3 Inventory" size="small"/>
              <material_1.Chip icon={<icons_material_1.CheckCircleOutlined />} label="RDS Monitoring" size="small"/>
              <material_1.Chip icon={<icons_material_1.CheckCircleOutlined />} label="Lambda Metrics" size="small"/>
            </material_1.Stack>
          </material_1.Box>

          {/* Erro */}
          {error && (<material_1.Alert severity="error" sx={{ borderRadius: 1 }}>
              {error}
            </material_1.Alert>)}
        </material_1.Stack>
      </material_1.DialogContent>

      <material_1.DialogActions sx={{ p: 3, pt: 2 }}>
        <material_1.Button onClick={handleClose} disabled={isLoading} color="inherit">
          Cancelar
        </material_1.Button>
        <material_1.Button onClick={handleConnect} variant="contained" disabled={!isFormValid || isLoading} startIcon={isLoading ? <material_1.CircularProgress size={16}/> : <icons_material_1.CloudOutlined />} sx={{ minWidth: 120 }}>
          {isLoading ? 'Conectando...' : 'Conectar'}
        </material_1.Button>
      </material_1.DialogActions>
    </material_1.Dialog>);
}
//# sourceMappingURL=AWSConnectionDialog.js.map