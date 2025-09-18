import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  TextField,
  Switch,
  FormControlLabel,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Paper,
  Avatar,
  Chip,
} from '@mui/material';
import {
  Save,
  Edit,
  Delete,
  Add,
  Notifications,
  Security,
  AccountCircle,
  Business,
  CloudQueue,
  Email,
  Sms,
  Webhook,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { CostAnalyzerAPI } from '../services/api';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface NotificationRule {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'webhook';
  condition: string;
  threshold: number;
  enabled: boolean;
}

interface AWSConnection {
  id: string;
  accountId: string;
  accountName: string;
  region: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync: string;
}

export const SettingsPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [profileData, setProfileData] = useState({
    name: 'Administrador',
    email: 'admin@gamechange.com',
    company: 'AWS GameChange',
    phone: '+55 11 99999-9999',
  });
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    webhookNotifications: true,
    dailyReports: true,
    weeklyReports: true,
    monthlyReports: false,
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'notification' | 'aws' | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'email',
    condition: 'cost_increase',
    threshold: 10,
  });

  const api = new CostAnalyzerAPI();
  const queryClient = useQueryClient();

  const { data: notificationRules = [] } = useQuery({
    queryKey: ['notification-rules'],
    queryFn: async () => {
      return [
        {
          id: 'rule_1',
          name: 'Alerta de Custo Alto',
          type: 'email' as const,
          condition: 'Custo mensal > $5000',
          threshold: 5000,
          enabled: true,
        },
        {
          id: 'rule_2',
          name: 'Webhook de Otimização',
          type: 'webhook' as const,
          condition: 'Nova recomendação disponível',
          threshold: 0,
          enabled: true,
        },
        {
          id: 'rule_3',
          name: 'SMS de Emergência',
          type: 'sms' as const,
          condition: 'Custo diário > $500',
          threshold: 500,
          enabled: false,
        },
      ] as NotificationRule[];
    },
  });

  const { data: awsConnections = [] } = useQuery({
    queryKey: ['aws-connections'],
    queryFn: async () => {
      return [
        {
          id: 'aws_1',
          accountId: '123456789012',
          accountName: 'Produção',
          region: 'us-east-1',
          status: 'connected' as const,
          lastSync: '2024-01-15T10:30:00Z',
        },
        {
          id: 'aws_2',
          accountId: '234567890123',
          accountName: 'Desenvolvimento',
          region: 'us-west-2',
          status: 'connected' as const,
          lastSync: '2024-01-15T10:25:00Z',
        },
        {
          id: 'aws_3',
          accountId: '345678901234',
          accountName: 'Teste',
          region: 'eu-west-1',
          status: 'error' as const,
          lastSync: '2024-01-14T15:30:00Z',
        },
      ] as AWSConnection[];
    },
  });

  const saveProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return data;
    },
    onSuccess: () => {
      toast.success('Perfil atualizado com sucesso!');
    },
    onError: () => {
      toast.error('Erro ao atualizar perfil');
    },
  });

  const saveNotificationsMutation = useMutation({
    mutationFn: async (data: any) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return data;
    },
    onSuccess: () => {
      toast.success('Configurações de notificação atualizadas!');
    },
    onError: () => {
      toast.error('Erro ao atualizar configurações');
    },
  });

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleSaveProfile = () => {
    saveProfileMutation.mutate(profileData);
  };

  const handleSaveNotifications = () => {
    saveNotificationsMutation.mutate(notificationSettings);
  };

  const handleOpenDialog = (type: 'notification' | 'aws') => {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'success';
      case 'disconnected': return 'default';
      case 'error': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'connected': return 'Conectado';
      case 'disconnected': return 'Desconectado';
      case 'error': return 'Erro';
      default: return status;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'email': return <Email />;
      case 'sms': return <Sms />;
      case 'webhook': return <Webhook />;
      default: return <Notifications />;
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Configurações
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="settings tabs">
          <Tab icon={<AccountCircle />} label="Perfil" />
          <Tab icon={<Notifications />} label="Notificações" />
          <Tab icon={<CloudQueue />} label="AWS" />
          <Tab icon={<Security />} label="Segurança" />
        </Tabs>
      </Paper>

      <TabPanel value={tabValue} index={0}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Informações do Perfil
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Nome"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Empresa"
                    value={profileData.company}
                    onChange={(e) => setProfileData({ ...profileData, company: e.target.value })}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Telefone"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    margin="normal"
                  />
                </Grid>
              </Grid>
              <Box mt={3}>
                <Button
                  variant="contained"
                  startIcon={<Save />}
                  onClick={handleSaveProfile}
                  disabled={saveProfileMutation.isPending}
                >
                  {saveProfileMutation.isPending ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </motion.div>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Configurações Gerais
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemText primary="Notificações por Email" />
                      <ListItemSecondaryAction>
                        <Switch
                          checked={notificationSettings.emailNotifications}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            emailNotifications: e.target.checked
                          })}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Notificações por SMS" />
                      <ListItemSecondaryAction>
                        <Switch
                          checked={notificationSettings.smsNotifications}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            smsNotifications: e.target.checked
                          })}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Webhooks" />
                      <ListItemSecondaryAction>
                        <Switch
                          checked={notificationSettings.webhookNotifications}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            webhookNotifications: e.target.checked
                          })}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                  </List>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle1" gutterBottom>
                    Relatórios Automáticos
                  </Typography>
                  <List>
                    <ListItem>
                      <ListItemText primary="Relatórios Diários" />
                      <ListItemSecondaryAction>
                        <Switch
                          checked={notificationSettings.dailyReports}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            dailyReports: e.target.checked
                          })}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Relatórios Semanais" />
                      <ListItemSecondaryAction>
                        <Switch
                          checked={notificationSettings.weeklyReports}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            weeklyReports: e.target.checked
                          })}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    <ListItem>
                      <ListItemText primary="Relatórios Mensais" />
                      <ListItemSecondaryAction>
                        <Switch
                          checked={notificationSettings.monthlyReports}
                          onChange={(e) => setNotificationSettings({
                            ...notificationSettings,
                            monthlyReports: e.target.checked
                          })}
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                  </List>
                  <Box mt={2}>
                    <Button
                      variant="contained"
                      startIcon={<Save />}
                      onClick={handleSaveNotifications}
                      disabled={saveNotificationsMutation.isPending}
                    >
                      {saveNotificationsMutation.isPending ? 'Salvando...' : 'Salvar'}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">
                      Regras de Notificação
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={() => handleOpenDialog('notification')}
                    >
                      Nova Regra
                    </Button>
                  </Box>
                  <List>
                    {notificationRules.map((rule) => (
                      <ListItem key={rule.id}>
                        <ListItemText
                          primary={
                            <Box display="flex" alignItems="center" gap={1}>
                              {getNotificationIcon(rule.type)}
                              {rule.name}
                              <Chip
                                label={rule.enabled ? 'Ativo' : 'Inativo'}
                                color={rule.enabled ? 'success' : 'default'}
                                size="small"
                              />
                            </Box>
                          }
                          secondary={rule.condition}
                        />
                        <ListItemSecondaryAction>
                          <IconButton size="small">
                            <Edit />
                          </IconButton>
                          <IconButton size="small" color="error">
                            <Delete />
                          </IconButton>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </motion.div>
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6">
                  Conexões AWS
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => handleOpenDialog('aws')}
                >
                  Nova Conexão
                </Button>
              </Box>
              <Grid container spacing={3}>
                {awsConnections.map((connection) => (
                  <Grid item xs={12} md={6} lg={4} key={connection.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box display="flex" justifyContent="between" alignItems="flex-start" mb={2}>
                          <Box>
                            <Typography variant="h6">
                              {connection.accountName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {connection.accountId}
                            </Typography>
                          </Box>
                          <Chip
                            label={getStatusText(connection.status)}
                            color={getStatusColor(connection.status)}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Região: {connection.region}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Última sincronização: {new Date(connection.lastSync).toLocaleString()}
                        </Typography>
                        <Box mt={2} display="flex" gap={1}>
                          <Button size="small" variant="outlined">
                            Editar
                          </Button>
                          <Button size="small" variant="outlined" color="error">
                            Remover
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </motion.div>
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Alterar Senha
                  </Typography>
                  <TextField
                    fullWidth
                    label="Senha Atual"
                    type="password"
                    margin="normal"
                  />
                  <TextField
                    fullWidth
                    label="Nova Senha"
                    type="password"
                    margin="normal"
                  />
                  <TextField
                    fullWidth
                    label="Confirmar Nova Senha"
                    type="password"
                    margin="normal"
                  />
                  <Box mt={2}>
                    <Button variant="contained">
                      Alterar Senha
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Autenticação de Dois Fatores
                  </Typography>
                  <Alert severity="info" sx={{ mb: 2 }}>
                    A autenticação de dois fatores adiciona uma camada extra de segurança à sua conta.
                  </Alert>
                  <FormControlLabel
                    control={<Switch />}
                    label="Habilitar 2FA"
                  />
                  <Box mt={2}>
                    <Button variant="outlined">
                      Configurar 2FA
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </motion.div>
      </TabPanel>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogType === 'notification' ? 'Nova Regra de Notificação' : 'Nova Conexão AWS'}
        </DialogTitle>
        <DialogContent>
          {dialogType === 'notification' ? (
            <Box component="form" sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Nome da Regra"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                margin="normal"
                required
              />
            </Box>
          ) : (
            <Box component="form" sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Nome da Conta"
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="ID da Conta AWS"
                margin="normal"
                required
              />
              <TextField
                fullWidth
                label="Região"
                margin="normal"
                required
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Cancelar
          </Button>
          <Button onClick={handleCloseDialog} variant="contained">
            {dialogType === 'notification' ? 'Criar Regra' : 'Conectar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SettingsPage;