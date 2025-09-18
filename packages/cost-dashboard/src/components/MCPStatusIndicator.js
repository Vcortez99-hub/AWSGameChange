"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = MCPStatusIndicator;
const react_1 = __importDefault(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const getStatusConfig = (status) => {
    switch (status) {
        case 'connected':
            return {
                color: 'success',
                icon: <icons_material_1.CheckCircleOutlined />,
                label: 'MCP Conectado',
                description: 'Conexão ativa com AWS via MCP',
            };
        case 'connecting':
            return {
                color: 'warning',
                icon: <icons_material_1.HourglassEmptyOutlined />,
                label: 'Conectando...',
                description: 'Estabelecendo conexão MCP',
            };
        case 'error':
            return {
                color: 'error',
                icon: <icons_material_1.ErrorOutlined />,
                label: 'Erro MCP',
                description: 'Falha na conexão MCP',
            };
        case 'disconnected':
        default:
            return {
                color: 'default',
                icon: <icons_material_1.CloudOffOutlined />,
                label: 'MCP Desconectado',
                description: 'Clique para conectar',
            };
    }
};
function MCPStatusIndicator({ status, onConnect, onDisconnect, onRefresh, lastUpdate, error, }) {
    const [anchorEl, setAnchorEl] = react_1.default.useState(null);
    const statusConfig = getStatusConfig(status);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };
    const handleAction = (action) => {
        handleClose();
        switch (action) {
            case 'connect':
                onConnect();
                break;
            case 'disconnect':
                onDisconnect();
                break;
            case 'refresh':
                onRefresh();
                break;
        }
    };
    const open = Boolean(anchorEl);
    return (<>
      <material_1.Tooltip title={statusConfig.description}>
        <material_1.Chip icon={statusConfig.icon} label={statusConfig.label} color={statusConfig.color} onClick={handleClick} sx={{
            cursor: 'pointer',
            '& .MuiChip-icon': {
                fontSize: '1rem',
            },
        }}/>
      </material_1.Tooltip>

      <material_1.Popover open={open} anchorEl={anchorEl} onClose={handleClose} anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
        }} transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
        }} PaperProps={{
            sx: {
                p: 2,
                minWidth: 280,
                borderRadius: 2,
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            },
        }}>
        <material_1.Stack spacing={2}>
          {/* Header */}
          <material_1.Box display="flex" alignItems="center" gap={1}>
            <icons_material_1.CloudOutlined color="primary"/>
            <material_1.Typography variant="h6">
              Status MCP
            </material_1.Typography>
          </material_1.Box>

          <material_1.Divider />

          {/* Status Details */}
          <material_1.Stack spacing={1}>
            <material_1.Box display="flex" alignItems="center" gap={1}>
              {statusConfig.icon}
              <material_1.Typography variant="body2" fontWeight="medium">
                {statusConfig.label}
              </material_1.Typography>
            </material_1.Box>

            <material_1.Typography variant="body2" color="text.secondary">
              {statusConfig.description}
            </material_1.Typography>

            {lastUpdate && (<material_1.Typography variant="caption" color="text.secondary">
                Última atualização: {lastUpdate.toLocaleTimeString()}
              </material_1.Typography>)}

            {error && (<material_1.Typography variant="caption" color="error">
                Erro: {error}
              </material_1.Typography>)}
          </material_1.Stack>

          <material_1.Divider />

          {/* Actions */}
          <material_1.Stack spacing={1}>
            {status === 'disconnected' || status === 'error' ? (<material_1.Button variant="contained" startIcon={<icons_material_1.CloudOutlined />} onClick={() => handleAction('connect')} size="small" fullWidth>
                Conectar MCP
              </material_1.Button>) : (<material_1.Stack direction="row" spacing={1}>
                <material_1.Button variant="outlined" startIcon={<icons_material_1.RefreshOutlined />} onClick={() => handleAction('refresh')} size="small" flex={1}>
                  Atualizar
                </material_1.Button>
                <material_1.Button variant="outlined" color="error" startIcon={<icons_material_1.CloudOffOutlined />} onClick={() => handleAction('disconnect')} size="small" flex={1}>
                  Desconectar
                </material_1.Button>
              </material_1.Stack>)}
          </material_1.Stack>

          {/* MCP Info */}
          <material_1.Box sx={{ bgcolor: 'grey.50', p: 1.5, borderRadius: 1 }}>
            <material_1.Typography variant="caption" color="text.secondary" display="block">
              <strong>Model Context Protocol (MCP)</strong>
            </material_1.Typography>
            <material_1.Typography variant="caption" color="text.secondary">
              Protocolo unificado para integração com serviços AWS
            </material_1.Typography>
          </material_1.Box>
        </material_1.Stack>
      </material_1.Popover>
    </>);
}
//# sourceMappingURL=MCPStatusIndicator.js.map