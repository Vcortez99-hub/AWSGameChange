import React, { useState } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  Dialog,
  Typography,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Settings,
  CloudQueue,
  CheckCircle,
  Error,
  Star,
} from '@mui/icons-material';
import { useAWSAccount } from '../contexts/AWSAccountContext';
import { AWSAccountManager } from './AWSAccountManager';

interface AWSAccountSelectorProps {
  onAccountChange?: (accountId: string | null) => void;
  showManageButton?: boolean;
  required?: boolean;
  label?: string;
  helperText?: string;
  selectedAccount?: string;
  multiSelect?: boolean;
  selectedAccounts?: string[];
  onMultiAccountSelect?: (accountIds: string[]) => void;
}

const mockAWSAccounts: AWSAccount[] = [
  {
    id: 'acc-1',
    name: 'Production Account',
    accountId: '123456789012',
    region: 'us-east-1',
    status: 'connected',
    type: 'root',
    lastSync: new Date(Date.now() - 1000 * 60 * 30), // 30 min ago
    resourceCount: 245,
    estimatedCost: 2850.75
  },
  {
    id: 'acc-2',
    name: 'Development Account',
    accountId: '123456789013',
    region: 'us-east-1',
    status: 'connected',
    type: 'organization',
    lastSync: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    resourceCount: 89,
    estimatedCost: 456.20
  },
  {
    id: 'acc-3',
    name: 'Staging Account',
    accountId: '123456789014',
    region: 'us-west-2',
    status: 'connected',
    type: 'organization',
    lastSync: new Date(Date.now() - 1000 * 60 * 15), // 15 min ago
    resourceCount: 156,
    estimatedCost: 1234.50
  },
  {
    id: 'acc-4',
    name: 'Testing Account',
    accountId: '123456789015',
    region: 'eu-west-1',
    status: 'error',
    type: 'standalone',
    lastSync: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    resourceCount: 23,
    estimatedCost: 89.30
  }
];

const statusColors = {
  connected: '#4caf50',
  disconnected: '#9e9e9e',
  error: '#f44336',
  connecting: '#ff9800'
};

const typeIcons = {
  root: <Business />,
  organization: <CloudQueue />,
  standalone: <AccountCircle />
};

export const AWSAccountSelector: React.FC<AWSAccountSelectorProps> = ({
  onAccountSelect,
  selectedAccount,
  multiSelect = false,
  selectedAccounts = [],
  onMultiAccountSelect
}) => {
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<AWSAccount[]>(mockAWSAccounts);
  const [addAccountDialog, setAddAccountDialog] = useState(false);
  const [newAccount, setNewAccount] = useState({
    name: '',
    accountId: '',
    accessKey: '',
    secretKey: '',
    region: 'us-east-1'
  });

  const handleAccountChange = (accountId: string) => {
    if (multiSelect && onMultiAccountSelect) {
      const newSelection = selectedAccounts.includes(accountId)
        ? selectedAccounts.filter(id => id !== accountId)
        : [...selectedAccounts, accountId];
      onMultiAccountSelect(newSelection);
    } else {
      setLoading(true);
      onAccountSelect(accountId);
      setTimeout(() => setLoading(false), 1000);
    }
  };

  const handleRefreshAccounts = () => {
    setLoading(true);
    // Simular refresh
    setTimeout(() => {
      setAccounts(prev => prev.map(acc => ({
        ...acc,
        lastSync: new Date(),
        status: acc.status === 'error' ? 'connected' : acc.status
      })));
      setLoading(false);
    }, 2000);
  };

  const handleAddAccount = () => {
    if (newAccount.name && newAccount.accountId) {
      const account: AWSAccount = {
        id: `acc-${Date.now()}`,
        name: newAccount.name,
        accountId: newAccount.accountId,
        region: newAccount.region,
        status: 'connecting',
        type: 'standalone',
        lastSync: new Date(),
        resourceCount: 0,
        estimatedCost: 0
      };
      
      setAccounts(prev => [...prev, account]);
      setAddAccountDialog(false);
      setNewAccount({ name: '', accountId: '', accessKey: '', secretKey: '', region: 'us-east-1' });
      
      // Simular conexão
      setTimeout(() => {
        setAccounts(prev => prev.map(acc => 
          acc.id === account.id ? { ...acc, status: 'connected' as const } : acc
        ));
      }, 3000);
    }
  };

  const formatLastSync = (date?: Date) => {
    if (!date) return 'Nunca';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days > 0) return `${days}d atrás`;
    if (hours > 0) return `${hours}h atrás`;
    if (minutes > 0) return `${minutes}min atrás`;
    return 'Agora';
  };

  const selectedAccountData = accounts.find(acc => acc.id === selectedAccount);
  const selectedAccountsData = accounts.filter(acc => selectedAccounts.includes(acc.id));

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccountCircle color="primary" />
          Contas AWS {multiSelect && `(${selectedAccounts.length} selecionadas)`}
        </Typography>
        <Box>
          <Tooltip title="Atualizar contas">
            <IconButton onClick={handleRefreshAccounts} disabled={loading}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <Tooltip title="Adicionar conta">
            <IconButton onClick={() => setAddAccountDialog(true)}>
              <Add />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Alert severity="info" sx={{ mb: 3 }}>
        {multiSelect 
          ? 'Selecione uma ou mais contas AWS para executar análises em paralelo'
          : 'Escolha a conta AWS onde deseja executar as análises do MCP selecionado'
        }
      </Alert>

      <Grid container spacing={2}>
        {accounts.map((account) => (
          <Grid item xs={12} md={6} key={account.id}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                border: (multiSelect ? selectedAccounts.includes(account.id) : selectedAccount === account.id) 
                  ? 2 : 1,
                borderColor: (multiSelect ? selectedAccounts.includes(account.id) : selectedAccount === account.id)
                  ? 'primary.main' : 'divider',
                '&:hover': { boxShadow: 3 }
              }}
              onClick={() => handleAccountChange(account.id)}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Avatar sx={{ bgcolor: statusColors[account.status] }}>
                    {typeIcons[account.type]}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6">{account.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {account.accountId} • {account.region}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Chip 
                      label={account.status} 
                      size="small"
                      sx={{ 
                        bgcolor: statusColors[account.status], 
                        color: 'white',
                        textTransform: 'capitalize'
                      }}
                    />
                  </Box>
                </Box>

                <Divider sx={{ my: 1 }} />

                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Recursos
                    </Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {account.resourceCount || 0}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Custo Estimado
                    </Typography>
                    <Typography variant="body2" fontWeight="bold" color="success.main">
                      ${account.estimatedCost?.toFixed(2) || '0.00'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary">
                      Última Sincronização: {formatLastSync(account.lastSync)}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
          <CircularProgress />
          <Typography variant="body2" sx={{ ml: 2 }}>
            Carregando dados da conta...
          </Typography>
        </Box>
      )}

      {/* Dialog para adicionar nova conta */}
      <Dialog open={addAccountDialog} onClose={() => setAddAccountDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Adicionar Nova Conta AWS</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Nome da Conta"
              value={newAccount.name}
              onChange={(e) => setNewAccount(prev => ({ ...prev, name: e.target.value }))}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Account ID"
              value={newAccount.accountId}
              onChange={(e) => setNewAccount(prev => ({ ...prev, accountId: e.target.value }))}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Access Key ID"
              value={newAccount.accessKey}
              onChange={(e) => setNewAccount(prev => ({ ...prev, accessKey: e.target.value }))}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Secret Access Key"
              type="password"
              value={newAccount.secretKey}
              onChange={(e) => setNewAccount(prev => ({ ...prev, secretKey: e.target.value }))}
              sx={{ mb: 2 }}
            />
            <FormControl fullWidth>
              <InputLabel>Região</InputLabel>
              <Select
                value={newAccount.region}
                onChange={(e) => setNewAccount(prev => ({ ...prev, region: e.target.value }))}
              >
                <MenuItem value="us-east-1">US East (N. Virginia)</MenuItem>
                <MenuItem value="us-west-2">US West (Oregon)</MenuItem>
                <MenuItem value="eu-west-1">Europe (Ireland)</MenuItem>
                <MenuItem value="ap-southeast-1">Asia Pacific (Singapore)</MenuItem>
                <MenuItem value="sa-east-1">South America (São Paulo)</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddAccountDialog(false)}>Cancelar</Button>
          <Button onClick={handleAddAccount} variant="contained">Adicionar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AWSAccountSelector;