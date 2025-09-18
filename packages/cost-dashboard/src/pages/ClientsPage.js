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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientsPage = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const framer_motion_1 = require("framer-motion");
const date_fns_1 = require("date-fns");
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
const ClientContext_1 = require("../contexts/ClientContext");
const ClientsPage = () => {
    const { clients, isLoading, addClient, updateClient, deleteClient } = (0, ClientContext_1.useClient)();
    const [selectedClient, setSelectedClient] = (0, react_1.useState)(null);
    const [menuAnchor, setMenuAnchor] = (0, react_1.useState)(null);
    const [dialogOpen, setDialogOpen] = (0, react_1.useState)(false);
    const [editMode, setEditMode] = (0, react_1.useState)(false);
    const [formData, setFormData] = (0, react_1.useState)({
        name: '',
        email: '',
        company: '',
        awsAccountId: '',
        awsRegion: 'us-east-1',
    });
    const handleMenuClick = (event, client) => {
        setSelectedClient(client);
        setMenuAnchor(event.currentTarget);
    };
    const handleMenuClose = () => {
        setMenuAnchor(null);
        setSelectedClient(null);
    };
    const handleCreateClient = () => {
        setDialogOpen(true);
        setEditMode(false);
        setFormData({ name: '', email: '', company: '', awsAccountId: '', awsRegion: 'us-east-1' });
    };
    const handleEditClient = () => {
        if (selectedClient) {
            setFormData({
                name: selectedClient.name,
                email: selectedClient.email,
                company: selectedClient.company,
                awsAccountId: selectedClient.awsAccountId,
                awsRegion: selectedClient.awsRegion || 'us-east-1',
            });
            setEditMode(true);
            setDialogOpen(true);
        }
        handleMenuClose();
    };
    const handleDeleteClient = () => {
        if (selectedClient) {
            deleteClient(selectedClient.id);
            react_hot_toast_1.default.success('Cliente excluído com sucesso!');
        }
        handleMenuClose();
    };
    const handleSubmit = () => {
        if (!formData.name || !formData.email || !formData.company || !formData.awsAccountId) {
            react_hot_toast_1.default.error('Preencha todos os campos');
            return;
        }
        try {
            if (editMode && selectedClient) {
                updateClient(selectedClient.id, {
                    ...formData,
                    status: selectedClient.status,
                });
                react_hot_toast_1.default.success('Cliente atualizado com sucesso!');
            }
            else {
                addClient({
                    ...formData,
                    status: 'active',
                });
                react_hot_toast_1.default.success('Cliente criado com sucesso!');
            }
            setDialogOpen(false);
            setFormData({ name: '', email: '', company: '', awsAccountId: '', awsRegion: 'us-east-1' });
        }
        catch (error) {
            react_hot_toast_1.default.error(editMode ? 'Erro ao atualizar cliente' : 'Erro ao criar cliente');
        }
    };
    const getStatusColor = (status) => {
        return status === 'active' ? 'success' : 'default';
    };
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'USD',
        }).format(value);
    };
    if (isLoading) {
        return (<material_1.Box p={3}>
        <material_1.Typography variant="h4" gutterBottom>
          Clientes
        </material_1.Typography>
        <material_1.Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, index) => (<material_1.Grid item xs={12} md={6} lg={4} key={index}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Skeleton variant="circular" width={40} height={40}/>
                  <material_1.Skeleton variant="text" width="80%"/>
                  <material_1.Skeleton variant="text" width="60%"/>
                  <material_1.Skeleton variant="rectangular" height={60}/>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>))}
        </material_1.Grid>
      </material_1.Box>);
    }
    return (<material_1.Box p={3}>
      <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <material_1.Typography variant="h4" gutterBottom>
          Clientes ({clients.length})
        </material_1.Typography>
        <material_1.Button variant="contained" startIcon={<icons_material_1.Add />} onClick={handleCreateClient} sx={{
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            '&:hover': {
                background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
            },
        }}>
          Novo Cliente
        </material_1.Button>
      </material_1.Box>

      <material_1.Grid container spacing={3}>
        {clients.map((client, index) => (<material_1.Grid item xs={12} md={6} lg={4} key={client.id}>
            <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.1 }}>
              <material_1.Card sx={{
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                },
            }}>
                <material_1.CardContent>
                  <material_1.Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <material_1.Box display="flex" alignItems="center" gap={2}>
                      <material_1.Avatar sx={{ bgcolor: 'primary.main' }}>
                        <icons_material_1.Business />
                      </material_1.Avatar>
                      <material_1.Box>
                        <material_1.Typography variant="h6" noWrap>
                          {client.name}
                        </material_1.Typography>
                        <material_1.Typography variant="body2" color="text.secondary" noWrap>
                          {client.company}
                        </material_1.Typography>
                      </material_1.Box>
                    </material_1.Box>
                    <material_1.IconButton size="small" onClick={(e) => handleMenuClick(e, client)}>
                      <icons_material_1.MoreVert />
                    </material_1.IconButton>
                  </material_1.Box>

                  <material_1.Box mb={2}>
                    <material_1.Chip label={client.status === 'active' ? 'Ativo' : 'Inativo'} color={getStatusColor(client.status)} size="small"/>
                  </material_1.Box>

                  <material_1.Box mb={2}>
                    <material_1.Typography variant="body2" color="text.secondary" gutterBottom>
                      Conta AWS: {client.awsAccountId}
                    </material_1.Typography>
                    <material_1.Typography variant="body2" color="text.secondary">
                      Email: {client.email}
                    </material_1.Typography>
                  </material_1.Box>

                  <material_1.Box display="flex" justifyContent="space-between" mb={2}>
                    <material_1.Box textAlign="center">
                      <material_1.Typography variant="h6" color="primary">
                        {formatCurrency(client.totalCost)}
                      </material_1.Typography>
                      <material_1.Typography variant="caption" color="text.secondary">
                        Custo Total
                      </material_1.Typography>
                    </material_1.Box>
                    <material_1.Box textAlign="center">
                      <material_1.Typography variant="h6" color="success.main">
                        {formatCurrency(client.potentialSavings)}
                      </material_1.Typography>
                      <material_1.Typography variant="caption" color="text.secondary">
                        Economia Potencial
                      </material_1.Typography>
                    </material_1.Box>
                  </material_1.Box>

                  <material_1.Typography variant="caption" color="text.secondary">
                    Última análise: {(0, date_fns_1.format)(new Date(client.lastAnalysis), 'dd/MM/yyyy HH:mm')}
                  </material_1.Typography>
                </material_1.CardContent>
              </material_1.Card>
            </framer_motion_1.motion.div>
          </material_1.Grid>))}
      </material_1.Grid>

      <material_1.Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
        <material_1.MenuItem onClick={handleMenuClose}>
          <icons_material_1.Visibility sx={{ mr: 1 }}/>
          Ver Detalhes
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleMenuClose}>
          <icons_material_1.Assessment sx={{ mr: 1 }}/>
          Nova Análise
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleEditClient}>
          <icons_material_1.Edit sx={{ mr: 1 }}/>
          Editar
        </material_1.MenuItem>
        <material_1.MenuItem onClick={handleDeleteClient} sx={{ color: 'error.main' }}>
          <icons_material_1.Delete sx={{ mr: 1 }}/>
          Excluir
        </material_1.MenuItem>
      </material_1.Menu>

      <material_1.Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <material_1.DialogTitle>{editMode ? 'Editar Cliente' : 'Novo Cliente'}</material_1.DialogTitle>
        <material_1.DialogContent>
          <material_1.Box component="form" sx={{ mt: 1 }}>
            <material_1.TextField fullWidth label="Nome" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} margin="normal" required/>
            <material_1.TextField fullWidth label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} margin="normal" required/>
            <material_1.TextField fullWidth label="Empresa" value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} margin="normal" required/>
            <material_1.TextField fullWidth label="ID da Conta AWS" value={formData.awsAccountId} onChange={(e) => setFormData({ ...formData, awsAccountId: e.target.value })} margin="normal" required helperText="ID de 12 dígitos da conta AWS"/>
            <material_1.FormControl fullWidth margin="normal">
              <material_1.InputLabel>Região AWS</material_1.InputLabel>
              <material_1.Select value={formData.awsRegion} label="Região AWS" onChange={(e) => setFormData({ ...formData, awsRegion: e.target.value })}>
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
          <material_1.Button onClick={() => setDialogOpen(false)}>
            Cancelar
          </material_1.Button>
          <material_1.Button onClick={handleSubmit} variant="contained">
            {editMode ? 'Atualizar Cliente' : 'Criar Cliente'}
          </material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
};
exports.ClientsPage = ClientsPage;
exports.default = exports.ClientsPage;
//# sourceMappingURL=ClientsPage.js.map