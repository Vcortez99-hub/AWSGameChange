import React from 'react';
import {
  Box,
  Chip,
  Tooltip,
  IconButton,
  Typography,
  Popover,
  Stack,
  Divider,
  Button,
} from '@mui/material';
import {
  CloudOutlined,
  CloudOffOutlined,
  SettingsOutlined,
  RefreshOutlined,
  CheckCircleOutlined,
  ErrorOutlined,
  HourglassEmptyOutlined,
} from '@mui/icons-material';
import { MCPConnectionStatus } from '../hooks/useMCP';

interface MCPStatusIndicatorProps {
  status: MCPConnectionStatus;
  onConnect: () => void;
  onDisconnect: () => void;
  onRefresh: () => void;
  lastUpdate?: Date;
  error?: string | null;
}

const getStatusConfig = (status: MCPConnectionStatus) => {
  switch (status) {
    case 'connected':
      return {
        color: 'success' as const,
        icon: <CheckCircleOutlined />,
        label: 'MCP Conectado',
        description: 'Conexão ativa com AWS via MCP',
      };
    case 'connecting':
      return {
        color: 'warning' as const,
        icon: <HourglassEmptyOutlined />,
        label: 'Conectando...',
        description: 'Estabelecendo conexão MCP',
      };
    case 'error':
      return {
        color: 'error' as const,
        icon: <ErrorOutlined />,
        label: 'Erro MCP',
        description: 'Falha na conexão MCP',
      };
    case 'disconnected':
    default:
      return {
        color: 'default' as const,
        icon: <CloudOffOutlined />,
        label: 'MCP Desconectado',
        description: 'Clique para conectar',
      };
  }
};

export default function MCPStatusIndicator({
  status,
  onConnect,
  onDisconnect,
  onRefresh,
  lastUpdate,
  error,
}: MCPStatusIndicatorProps) {
  const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
  const statusConfig = getStatusConfig(status);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = (action: 'connect' | 'disconnect' | 'refresh') => {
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

  return (
    <>
      <Tooltip title={statusConfig.description}>
        <Chip
          icon={statusConfig.icon}
          label={statusConfig.label}
          color={statusConfig.color}
          onClick={handleClick}
          sx={{
            cursor: 'pointer',
            '& .MuiChip-icon': {
              fontSize: '1rem',
            },
          }}
        />
      </Tooltip>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            p: 2,
            minWidth: 280,
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
          },
        }}
      >
        <Stack spacing={2}>
          {/* Header */}
          <Box display="flex" alignItems="center" gap={1}>
            <CloudOutlined color="primary" />
            <Typography variant="h6">
              Status MCP
            </Typography>
          </Box>

          <Divider />

          {/* Status Details */}
          <Stack spacing={1}>
            <Box display="flex" alignItems="center" gap={1}>
              {statusConfig.icon}
              <Typography variant="body2" fontWeight="medium">
                {statusConfig.label}
              </Typography>
            </Box>

            <Typography variant="body2" color="text.secondary">
              {statusConfig.description}
            </Typography>

            {lastUpdate && (
              <Typography variant="caption" color="text.secondary">
                Última atualização: {lastUpdate.toLocaleTimeString()}
              </Typography>
            )}

            {error && (
              <Typography variant="caption" color="error">
                Erro: {error}
              </Typography>
            )}
          </Stack>

          <Divider />

          {/* Actions */}
          <Stack spacing={1}>
            {status === 'disconnected' || status === 'error' ? (
              <Button
                variant="contained"
                startIcon={<CloudOutlined />}
                onClick={() => handleAction('connect')}
                size="small"
                fullWidth
              >
                Conectar MCP
              </Button>
            ) : (
              <Stack direction="row" spacing={1}>
                <Button
                  variant="outlined"
                  startIcon={<RefreshOutlined />}
                  onClick={() => handleAction('refresh')}
                  size="small"
                  flex={1}
                >
                  Atualizar
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<CloudOffOutlined />}
                  onClick={() => handleAction('disconnect')}
                  size="small"
                  flex={1}
                >
                  Desconectar
                </Button>
              </Stack>
            )}
          </Stack>

          {/* MCP Info */}
          <Box sx={{ bgcolor: 'grey.50', p: 1.5, borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary" display="block">
              <strong>Model Context Protocol (MCP)</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Protocolo unificado para integração com serviços AWS
            </Typography>
          </Box>
        </Stack>
      </Popover>
    </>
  );
}