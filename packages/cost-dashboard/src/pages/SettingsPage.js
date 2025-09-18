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
exports.SettingsPage = void 0;
const react_1 = __importStar(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const framer_motion_1 = require("framer-motion");
const react_query_1 = require("@tanstack/react-query");
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
const api_1 = require("../services/api");
function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (<div role="tabpanel" hidden={value !== index} id={`settings-tabpanel-${index}`} aria-labelledby={`settings-tab-${index}`} {...other}>
      {value === index && <material_1.Box sx={{ p: 3 }}>{children}</material_1.Box>}
    </div>);
}
const SettingsPage = () => {
    const [tabValue, setTabValue] = (0, react_1.useState)(0);
    const [profileData, setProfileData] = (0, react_1.useState)({
        name: 'Administrador',
        email: 'admin@gamechange.com',
        company: 'AWS GameChange',
        phone: '+55 11 99999-9999',
    });
    const [notificationSettings, setNotificationSettings] = (0, react_1.useState)({
        emailNotifications: true,
        smsNotifications: false,
        webhookNotifications: true,
        dailyReports: true,
        weeklyReports: true,
        monthlyReports: false,
    });
    const [dialogOpen, setDialogOpen] = (0, react_1.useState)(false);
    const [dialogType, setDialogType] = (0, react_1.useState)(null);
    const [formData, setFormData] = (0, react_1.useState)({
        name: '',
        type: 'email',
        condition: 'cost_increase',
        threshold: 10,
    });
    const api = new api_1.CostAnalyzerAPI();
    const queryClient = (0, react_query_1.useQueryClient)();
    const { data: notificationRules = [] } = (0, react_query_1.useQuery)({
        queryKey: ['notification-rules'],
        queryFn: async () => {
            return [
                {
                    id: 'rule_1',
                    name: 'Alerta de Custo Alto',
                    type: 'email',
                    condition: 'Custo mensal > $5000',
                    threshold: 5000,
                    enabled: true,
                },
                {
                    id: 'rule_2',
                    name: 'Webhook de Otimização',
                    type: 'webhook',
                    condition: 'Nova recomendação disponível',
                    threshold: 0,
                    enabled: true,
                },
                {
                    id: 'rule_3',
                    name: 'SMS de Emergência',
                    type: 'sms',
                    condition: 'Custo diário > $500',
                    threshold: 500,
                    enabled: false,
                },
            ];
        },
    });
    const { data: awsConnections = [] } = (0, react_query_1.useQuery)({
        queryKey: ['aws-connections'],
        queryFn: async () => {
            return [
                {
                    id: 'aws_1',
                    accountId: '123456789012',
                    accountName: 'Produção',
                    region: 'us-east-1',
                    status: 'connected',
                    lastSync: '2024-01-15T10:30:00Z',
                },
                {
                    id: 'aws_2',
                    accountId: '234567890123',
                    accountName: 'Desenvolvimento',
                    region: 'us-west-2',
                    status: 'connected',
                    lastSync: '2024-01-15T10:25:00Z',
                },
                {
                    id: 'aws_3',
                    accountId: '345678901234',
                    accountName: 'Teste',
                    region: 'eu-west-1',
                    status: 'error',
                    lastSync: '2024-01-14T15:30:00Z',
                },
            ];
        },
    });
    const saveProfileMutation = (0, react_query_1.useMutation)({
        mutationFn: async (data) => {
            await new Promise(resolve => setTimeout(resolve, 1000));
            return data;
        },
        onSuccess: () => {
            react_hot_toast_1.default.success('Perfil atualizado com sucesso!');
        },
        onError: () => {
            react_hot_toast_1.default.error('Erro ao atualizar perfil');
        },
    });
    const saveNotificationsMutation = (0, react_query_1.useMutation)({
        mutationFn: async (data) => {
            await new Promise(resolve => setTimeout(resolve, 1000));
            return data;
        },
        onSuccess: () => {
            react_hot_toast_1.default.success('Configurações de notificação atualizadas!');
        },
        onError: () => {
            react_hot_toast_1.default.error('Erro ao atualizar configurações');
        },
    });
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };
    const handleSaveProfile = () => {
        saveProfileMutation.mutate(profileData);
    };
    const handleSaveNotifications = () => {
        saveNotificationsMutation.mutate(notificationSettings);
    };
    const handleOpenDialog = (type) => {
        setDialogType(type);
        setDialogOpen(true);
    };
    const handleCloseDialog = () => {
        setDialogOpen(false);
        setDialogType(null);
        setFormData({
            name: '',
            type: 'email',
            condition: 'cost_increase',
            threshold: 10,
        });
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'connected': return 'success';
            case 'disconnected': return 'default';
            case 'error': return 'error';
            default: return 'default';
        }
    };
    const getStatusText = (status) => {
        switch (status) {
            case 'connected': return 'Conectado';
            case 'disconnected': return 'Desconectado';
            case 'error': return 'Erro';
            default: return status;
        }
    };
    const getNotificationIcon = (type) => {
        switch (type) {
            case 'email': return <icons_material_1.Email />;
            case 'sms': return <icons_material_1.Sms />;
            case 'webhook': return <icons_material_1.Webhook />;
            default: return <icons_material_1.Notifications />;
        }
    };
    return (<material_1.Box p={3}>
      <material_1.Typography variant="h4" gutterBottom>
        Configurações
      </material_1.Typography>

      <material_1.Paper sx={{ mb: 3 }}>
        <material_1.Tabs value={tabValue} onChange={handleTabChange} aria-label="settings tabs">
          <material_1.Tab icon={<icons_material_1.AccountCircle />} label="Perfil"/>
          <material_1.Tab icon={<icons_material_1.Notifications />} label="Notificações"/>
          <material_1.Tab icon={<icons_material_1.CloudQueue />} label="AWS"/>
          <material_1.Tab icon={<icons_material_1.Security />} label="Segurança"/>
        </material_1.Tabs>
      </material_1.Paper>

      <TabPanel value={tabValue} index={0}>
        <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Typography variant="h6" gutterBottom>
                Informações do Perfil
              </material_1.Typography>
              <material_1.Grid container spacing={3}>
                <material_1.Grid item xs={12} md={6}>
                  <material_1.TextField fullWidth label="Nome" value={profileData.name} onChange={(e) => setProfileData({ ...profileData, name: e.target.value })} margin="normal"/>
                </material_1.Grid>
                <material_1.Grid item xs={12} md={6}>
                  <material_1.TextField fullWidth label="Email" type="email" value={profileData.email} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} margin="normal"/>
                </material_1.Grid>
                <material_1.Grid item xs={12} md={6}>
                  <material_1.TextField fullWidth label="Empresa" value={profileData.company} onChange={(e) => setProfileData({ ...profileData, company: e.target.value })} margin="normal"/>
                </material_1.Grid>
                <material_1.Grid item xs={12} md={6}>
                  <material_1.TextField fullWidth label="Telefone" value={profileData.phone} onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })} margin="normal"/>
                </material_1.Grid>
              </material_1.Grid>
              <material_1.Box mt={3}>
                <material_1.Button variant="contained" startIcon={<icons_material_1.Save />} onClick={handleSaveProfile} disabled={saveProfileMutation.isPending}>
                  {saveProfileMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
                </material_1.Button>
              </material_1.Box>
            </material_1.CardContent>
          </material_1.Card>
        </framer_motion_1.motion.div>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <material_1.Grid container spacing={3}>
            <material_1.Grid item xs={12} md={6}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Typography variant="h6" gutterBottom>
                    Configurações Gerais
                  </material_1.Typography>
                  <material_1.List>
                    <material_1.ListItem>
                      <material_1.ListItemText primary="Notificações por Email"/>
                      <material_1.ListItemSecondaryAction>
                        <material_1.Switch checked={notificationSettings.emailNotifications} onChange={(e) => setNotificationSettings({
            ...notificationSettings,
            emailNotifications: e.target.checked
        })}/>
                      </material_1.ListItemSecondaryAction>
                    </material_1.ListItem>
                    <material_1.ListItem>
                      <material_1.ListItemText primary="Notificações por SMS"/>
                      <material_1.ListItemSecondaryAction>
                        <material_1.Switch checked={notificationSettings.smsNotifications} onChange={(e) => setNotificationSettings({
            ...notificationSettings,
            smsNotifications: e.target.checked
        })}/>
                      </material_1.ListItemSecondaryAction>
                    </material_1.ListItem>
                    <material_1.ListItem>
                      <material_1.ListItemText primary="Webhooks"/>
                      <material_1.ListItemSecondaryAction>
                        <material_1.Switch checked={notificationSettings.webhookNotifications} onChange={(e) => setNotificationSettings({
            ...notificationSettings,
            webhookNotifications: e.target.checked
        })}/>
                      </material_1.ListItemSecondaryAction>
                    </material_1.ListItem>
                  </material_1.List>
                  <material_1.Divider sx={{ my: 2 }}/>
                  <material_1.Typography variant="subtitle1" gutterBottom>
                    Relatórios Automáticos
                  </material_1.Typography>
                  <material_1.List>
                    <material_1.ListItem>
                      <material_1.ListItemText primary="Relatórios Diários"/>
                      <material_1.ListItemSecondaryAction>
                        <material_1.Switch checked={notificationSettings.dailyReports} onChange={(e) => setNotificationSettings({
            ...notificationSettings,
            dailyReports: e.target.checked
        })}/>
                      </material_1.ListItemSecondaryAction>
                    </material_1.ListItem>
                    <material_1.ListItem>
                      <material_1.ListItemText primary="Relatórios Semanais"/>
                      <material_1.ListItemSecondaryAction>
                        <material_1.Switch checked={notificationSettings.weeklyReports} onChange={(e) => setNotificationSettings({
            ...notificationSettings,
            weeklyReports: e.target.checked
        })}/>
                      </material_1.ListItemSecondaryAction>
                    </material_1.ListItem>
                    <material_1.ListItem>
                      <material_1.ListItemText primary="Relatórios Mensais"/>
                      <material_1.ListItemSecondaryAction>
                        <material_1.Switch checked={notificationSettings.monthlyReports} onChange={(e) => setNotificationSettings({
            ...notificationSettings,
            monthlyReports: e.target.checked
        })}/>
                      </material_1.ListItemSecondaryAction>
                    </material_1.ListItem>
                  </material_1.List>
                  <material_1.Box mt={2}>
                    <material_1.Button variant="contained" startIcon={<icons_material_1.Save />} onClick={handleSaveNotifications} disabled={saveNotificationsMutation.isPending}>
                      {saveNotificationsMutation.isPending ? 'Salvando...' : 'Salvar'}
                    </material_1.Button>
                  </material_1.Box>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>
            <material_1.Grid item xs={12} md={6}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <material_1.Typography variant="h6">
                      Regras de Notificação
                    </material_1.Typography>
                    <material_1.Button variant="outlined" startIcon={<icons_material_1.Add />} onClick={() => handleOpenDialog('notification')}>
                      Nova Regra
                    </material_1.Button>
                  </material_1.Box>
                  <material_1.List>
                    {notificationRules.map((rule) => (<material_1.ListItem key={rule.id}>
                        <material_1.ListItemText primary={<material_1.Box display="flex" alignItems="center" gap={1}>
                              {getNotificationIcon(rule.type)}
                              {rule.name}
                              <material_1.Chip label={rule.enabled ? 'Ativo' : 'Inativo'} color={rule.enabled ? 'success' : 'default'} size="small"/>
                            </material_1.Box>} secondary={rule.condition}/>
                        <material_1.ListItemSecondaryAction>
                          <material_1.IconButton size="small">
                            <icons_material_1.Edit />
                          </material_1.IconButton>
                          <material_1.IconButton size="small" color="error">
                            <icons_material_1.Delete />
                          </material_1.IconButton>
                        </material_1.ListItemSecondaryAction>
                      </material_1.ListItem>))}
                  </material_1.List>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>
          </material_1.Grid>
        </framer_motion_1.motion.div>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <material_1.Card>
            <material_1.CardContent>
              <material_1.Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <material_1.Typography variant="h6">
                  Conexões AWS
                </material_1.Typography>
                <material_1.Button variant="contained" startIcon={<icons_material_1.Add />} onClick={() => handleOpenDialog('aws')}>
                  Nova Conexão
                </material_1.Button>
              </material_1.Box>
              <material_1.Grid container spacing={3}>
                {awsConnections.map((connection) => (<material_1.Grid item xs={12} md={6} lg={4} key={connection.id}>
                    <material_1.Card variant="outlined">
                      <material_1.CardContent>
                        <material_1.Box display="flex" justifyContent="between" alignItems="flex-start" mb={2}>
                          <material_1.Box>
                            <material_1.Typography variant="h6">
                              {connection.accountName}
                            </material_1.Typography>
                            <material_1.Typography variant="body2" color="text.secondary">
                              {connection.accountId}
                            </material_1.Typography>
                          </material_1.Box>
                          <material_1.Chip label={getStatusText(connection.status)} color={getStatusColor(connection.status)} size="small"/>
                        </material_1.Box>
                        <material_1.Typography variant="body2" color="text.secondary" gutterBottom>
                          Região: {connection.region}
                        </material_1.Typography>
                        <material_1.Typography variant="body2" color="text.secondary">
                          Última sincronização: {new Date(connection.lastSync).toLocaleString()}
                        </material_1.Typography>
                        <material_1.Box mt={2} display="flex" gap={1}>
                          <material_1.Button size="small" variant="outlined">
                            Editar
                          </material_1.Button>
                          <material_1.Button size="small" variant="outlined" color="error">
                            Remover
                          </material_1.Button>
                        </material_1.Box>
                      </material_1.CardContent>
                    </material_1.Card>
                  </material_1.Grid>))}
              </material_1.Grid>
            </material_1.CardContent>
          </material_1.Card>
        </framer_motion_1.motion.div>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <material_1.Grid container spacing={3}>
            <material_1.Grid item xs={12} md={6}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Typography variant="h6" gutterBottom>
                    Alterar Senha
                  </material_1.Typography>
                  <material_1.TextField fullWidth label="Senha Atual" type="password" margin="normal"/>
                  <material_1.TextField fullWidth label="Nova Senha" type="password" margin="normal"/>
                  <material_1.TextField fullWidth label="Confirmar Nova Senha" type="password" margin="normal"/>
                  <material_1.Box mt={2}>
                    <material_1.Button variant="contained">
                      Alterar Senha
                    </material_1.Button>
                  </material_1.Box>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>
            <material_1.Grid item xs={12} md={6}>
              <material_1.Card>
                <material_1.CardContent>
                  <material_1.Typography variant="h6" gutterBottom>
                    Autenticação de Dois Fatores
                  </material_1.Typography>
                  <material_1.Alert severity="info" sx={{ mb: 2 }}>
                    A autenticação de dois fatores adiciona uma camada extra de segurança à sua conta.
                  </material_1.Alert>
                  <material_1.FormControlLabel control={<material_1.Switch />} label="Habilitar 2FA"/>
                  <material_1.Box mt={2}>
                    <material_1.Button variant="outlined">
                      Configurar 2FA
                    </material_1.Button>
                  </material_1.Box>
                </material_1.CardContent>
              </material_1.Card>
            </material_1.Grid>
          </material_1.Grid>
        </framer_motion_1.motion.div>
      </TabPanel>

      <material_1.Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <material_1.DialogTitle>
          {dialogType === 'notification' ? 'Nova Regra de Notificação' : 'Nova Conexão AWS'}
        </material_1.DialogTitle>
        <material_1.DialogContent>
          {dialogType === 'notification' ? (<material_1.Box component="form" sx={{ mt: 1 }}>
              <material_1.TextField fullWidth label="Nome da Regra" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} margin="normal" required/>
            </material_1.Box>) : (<material_1.Box component="form" sx={{ mt: 1 }}>
              <material_1.TextField fullWidth label="Nome da Conta" margin="normal" required/>
              <material_1.TextField fullWidth label="ID da Conta AWS" margin="normal" required/>
              <material_1.TextField fullWidth label="Região" margin="normal" required/>
            </material_1.Box>)}
        </material_1.DialogContent>
        <material_1.DialogActions>
          <material_1.Button onClick={handleCloseDialog}>
            Cancelar
          </material_1.Button>
          <material_1.Button onClick={handleCloseDialog} variant="contained">
            {dialogType === 'notification' ? 'Criar Regra' : 'Conectar'}
          </material_1.Button>
        </material_1.DialogActions>
      </material_1.Dialog>
    </material_1.Box>);
};
exports.SettingsPage = SettingsPage;
exports.default = exports.SettingsPage;
//# sourceMappingURL=SettingsPage.js.map