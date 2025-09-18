import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
} from '@mui/material';
import { CloudOutlined, SecurityOutlined, CheckCircleOutlined } from '@mui/icons-material';
import { AWSCredentials } from '../services/mcpService';

interface AWSConnectionDialogProps {
  open: boolean;
  onClose: () => void;
  onConnect: (credentials: AWSCredentials) => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
}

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

export default function AWSConnectionDialog({
  open,
  onClose,
  onConnect,
  isLoading = false,
  error = null,
}: AWSConnectionDialogProps) {
  const [credentials, setCredentials] = useState<AWSCredentials>({
    accessKeyId: '',
    secretAccessKey: '',
    region: 'us-east-1',
    sessionToken: '',
  });

  const [showSessionToken, setShowSessionToken] = useState(false);

  const handleInputChange = (field: keyof AWSCredentials) => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCredentials(prev => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  const handleRegionChange = (event: any) => {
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

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <CloudOutlined color="primary" />
          <Typography variant="h6" component="div">
            Conectar à AWS via MCP
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Configure suas credenciais AWS para análise automatizada via Model Context Protocol
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Stack spacing={3}>
          {/* Informações de Segurança */}
          <Alert 
            severity="info" 
            icon={<SecurityOutlined />}
            sx={{ borderRadius: 1 }}
          >
            <Typography variant="body2">
              <strong>Segurança:</strong> Suas credenciais são processadas localmente via MCP e não são armazenadas permanentemente.
            </Typography>
          </Alert>

          {/* Campos de Credenciais */}
          <TextField
            label="Access Key ID"
            value={credentials.accessKeyId}
            onChange={handleInputChange('accessKeyId')}
            fullWidth
            required
            placeholder="AKIA..."
            disabled={isLoading}
          />

          <TextField
            label="Secret Access Key"
            type="password"
            value={credentials.secretAccessKey}
            onChange={handleInputChange('secretAccessKey')}
            fullWidth
            required
            disabled={isLoading}
          />

          <FormControl fullWidth required>
            <InputLabel>Região AWS</InputLabel>
            <Select
              value={credentials.region}
              onChange={handleRegionChange}
              label="Região AWS"
              disabled={isLoading}
            >
              {AWS_REGIONS.map((region) => (
                <MenuItem key={region.value} value={region.value}>
                  {region.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Session Token (Opcional) */}
          <Box>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Typography variant="body2" color="text.secondary">
                Session Token (Opcional)
              </Typography>
              <Chip
                label={showSessionToken ? 'Habilitado' : 'Desabilitado'}
                size="small"
                color={showSessionToken ? 'primary' : 'default'}
                onClick={() => setShowSessionToken(!showSessionToken)}
                sx={{ cursor: 'pointer' }}
              />
            </Box>
            
            {showSessionToken && (
              <TextField
                label="Session Token"
                value={credentials.sessionToken}
                onChange={handleInputChange('sessionToken')}
                fullWidth
                multiline
                rows={2}
                placeholder="Para credenciais temporárias (STS)"
                disabled={isLoading}
              />
            )}
          </Box>

          {/* Recursos MCP Disponíveis */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Recursos MCP Disponíveis:
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
              <Chip icon={<CheckCircleOutlined />} label="Cost Explorer" size="small" />
              <Chip icon={<CheckCircleOutlined />} label="CloudWatch" size="small" />
              <Chip icon={<CheckCircleOutlined />} label="EC2 Analysis" size="small" />
              <Chip icon={<CheckCircleOutlined />} label="S3 Inventory" size="small" />
              <Chip icon={<CheckCircleOutlined />} label="RDS Monitoring" size="small" />
              <Chip icon={<CheckCircleOutlined />} label="Lambda Metrics" size="small" />
            </Stack>
          </Box>

          {/* Erro */}
          {error && (
            <Alert severity="error" sx={{ borderRadius: 1 }}>
              {error}
            </Alert>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button 
          onClick={handleClose} 
          disabled={isLoading}
          color="inherit"
        >
          Cancelar
        </Button>
        <Button
          onClick={handleConnect}
          variant="contained"
          disabled={!isFormValid || isLoading}
          startIcon={isLoading ? <CircularProgress size={16} /> : <CloudOutlined />}
          sx={{ minWidth: 120 }}
        >
          {isLoading ? 'Conectando...' : 'Conectar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}