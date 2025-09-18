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
exports.AWSAccountSelector = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const mockAWSAccounts = [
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
    root: <icons_material_1.Business />,
    organization: <icons_material_1.CloudQueue />,
    standalone: <icons_material_1.AccountCircle />
};
const AWSAccountSelector = ({ onAccountSelect, selectedAccount, multiSelect = false, selectedAccounts = [], onMultiAccountSelect }) => {
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [accounts, setAccounts] = (0, react_1.useState)(mockAWSAccounts);
    const [addAccountDialog, setAddAccountDialog] = (0, react_1.useState)(false);
    const [newAccount, setNewAccount] = (0, react_1.useState)({
        name: '',
        accountId: '',
        accessKey: '',
        secretKey: '',
        region: 'us-east-1'
    });
    const handleAccountChange = (accountId) => {
        if (multiSelect && onMultiAccountSelect) {
            const newSelection = selectedAccounts.includes(accountId)
                ? selectedAccounts.filter(id => id !== accountId)
                : [...selectedAccounts, accountId];
            onMultiAccountSelect(newSelection);
        }
        else {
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
            const account = {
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
                setAccounts(prev => prev.map(acc => acc.id === account.id ? { ...acc, status: 'connected' } : acc));
            }, 3000);
        }
    };
    const formatLastSync = (date) => {
        if (!date)
            return 'Nunca';
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days > 0)
            return `${days}d atrás`;
        if (hours > 0)
            return `${hours}h atrás`;
        if (minutes > 0)
            return `${minutes}min atrás`;
        return 'Agora';
    };
    const selectedAccountData = accounts.find(acc => acc.id === selectedAccount);
    const selectedAccountsData = accounts.filter(acc => selectedAccounts.includes(acc.id));
    return (<material_1.Box>
      <material_1.Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <material_1.Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <icons_material_1.AccountCircle color="primary"/>
          Contas AWS {multiSelect && `(${selectedAccounts.length} selecionadas)`}
        </material_1.Typography>
        <material_1.Box>
          <material_1.Tooltip title="Atualizar contas">
            <material_1.IconButton onClick={handleRefreshAccounts} disabled={loading}>
              <icons_material_1.Refresh />
            </material_1.IconButton>
          </material_1.Tooltip>
          <material_1.Tooltip title="Adicionar conta">
            <material_1.IconButton onClick={() => setAddAccountDialog(true)}>
              <icons_material_1.Add />
            </material_1.IconButton>
          </material_1.Tooltip>
        </material_1.Box>
      </material_1.Box>

      <material_1.Alert severity="info" sx={{ mb: 3 }}>
        {multiSelect
            ? 'Selecione uma ou mais contas AWS para executar análises em paralelo'
            : 'Escolha a conta AWS onde deseja executar as análises do MCP selecionado'}
      </material_1.Alert>

      <material_1.Grid container spacing={2}>
        {accounts.map((account) => (<material_1.Grid item xs={12} md={6} key={account.id}>
            <material_1.Card sx={{
                cursor: 'pointer',
                border: (multiSelect ? selectedAccounts.includes(account.id) : selectedAccount === account.id)
                    ? 2 : 1,
                borderColor: (multiSelect ? selectedAccounts.includes(account.id) : selectedAccount === account.id)
                    ? 'primary.main' : 'divider',
                '&:hover': { boxShadow: 3 }
            }} onClick={() => handleAccountChange(account.id)}>
              <material_1.CardContent>
                <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <material_1.Avatar sx={{ bgcolor: statusColors[account.status] }}>
                    {typeIcons[account.type]}
                  </material_1.Avatar>
                  <material_1.Box sx={{ flex: 1 }}>
                    <material_1.Typography variant="h6">{account.name}</material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      {account.accountId} • {account.region}
                    </material_1.Typography>
                  </material_1.Box>
                  <material_1.Box sx={{ textAlign: 'right' }}>
                    <material_1.Chip label={account.status} size="small" sx={{
                bgcolor: statusColors[account.status],
                color: 'white',
                textTransform: 'capitalize'
            }}/>
                  </material_1.Box>
                </material_1.Box>

                <material_1.Divider sx={{ my: 1 }}/>

                <material_1.Grid container spacing={2}>
                  <material_1.Grid item xs={6}>
                    <material_1.Typography variant="caption" color="text.secondary">
                      Recursos
                    </material_1.Typography>
                    <material_1.Typography variant="body2" fontWeight="bold">
                      {account.resourceCount || 0}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={6}>
                    <material_1.Typography variant="caption" color="text.secondary">
                      Custo Estimado
                    </material_1.Typography>
                    <material_1.Typography variant="body2" fontWeight="bold" color="success.main">
                      ${account.estimatedCost?.toFixed(2) || '0.00'}
                    </material_1.Typography>
                  </material_1.Grid>
                  <material_1.Grid item xs={12}>
                    <material_1.Typography variant="caption" color="text.secondary">
                      Última Sincronização: {formatLastSync(account.lastSync)}
                    </material_1.Typography>
                  </material_1.Grid>
                </material_1.Grid>
              </material_1.CardContent>
            </material_1.Card>
          </material_1.Grid>))}
      </material_1.Grid>

      {loading && (<material_1.Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
          <material_1.CircularProgress />
          <material_1.Typography variant="body2" sx={{ ml: 2 }}>
            Carregando dados da conta...
          </material_1.Typography>
        </material_1.Box>)}

      {/* Dialog para adicionar nova conta */}
      <material_1.Dialog open={addAccountDialog} onClose={() => setAddAccountDialog(false)} maxWidth="sm" fullWidth>
        <material_1.DialogTitle>Adicionar Nova Conta AWS</material_1.DialogTitle>
        <material_1.DialogContent>
          <material_1.Box sx={{ pt: 1 }}>
            <material_1.TextField fullWidth label="Nome da Conta" value={newAccount.name} onChange={(e) => setNewAccount(prev => ({ ...prev, name: e.target.value }))} sx={{ mb: 2 }}/>
            <material_1.TextField fullWidth label="Account ID" value={newAccount.accountId} onChange={(e) => setNewAccount(prev => ({ ...prev, accountId: e.target.value }))} sx={{ mb: 2 }}/>
            <material_1.TextField fullWidth label="Access Key ID" value={newAccount.accessKey} onChange={(e) => setNewAccount(prev => ({ ...prev, accessKey: e.target.value }))} sx={{ mb: 2 }}/>
            <material_1.TextField fullWidth label="Secret Access Key" type="password" value={newAccount.secretKey} onChange={(e) => setNewAccount(prev => ({ ...prev, secretKey: e.target.value }))} sx={{ mb: 2 }}/>
            <material_1.FormControl fullWidth>
              <material_1.InputLabel>Região</material_1.InputLabel>
              <material_1.Select value={newAccount.region} onChange={(e) => setNewAccount(prev => ({ ...prev, region: e.target.value }))}>
                <material_1.MenuItem value="us-east-1">US East (N. Virginia)</material_1.MenuItem>
                <material_1.MenuItem value="us-west-2">US West (Oregon)</material_1.MenuItem>
                <material_1.MenuItem value="eu-west-1">Europe (Ireland)</material_1.MenuItem>
                <material_1.MenuItem value="ap-southeast-1">Asia Pacific (Singapore)</material_1.MenuItem>
                <material_1.MenuItem value="sa-east-1">South America (São Paulo)</material_1.MenuItem>
              </material_1.Select>
            </material_1.FormControl>
          </material_1.Box>
        </material_1.DialogContent>
        <material_1.DialogActions>
          <material_1.Button onClick={() => setAddAccountDialog(false)}>Cancelar</material_1.Button>
          <material_1.Button onClick={handleAddAccount} variant="contained">Adicionar</material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
};
exports.AWSAccountSelector = AWSAccountSelector;
exports.default = exports.AWSAccountSelector;
//# sourceMappingURL=AWSAccountSelector.js.map