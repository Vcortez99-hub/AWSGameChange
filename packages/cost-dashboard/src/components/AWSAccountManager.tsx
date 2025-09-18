import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Switch,
  Chip,
  Alert,
  Divider,
  Menu,
  MenuList,
  ListItemIcon,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  MoreVert,
  CloudQueue,
  CheckCircle,
  Error,
  Star,
  StarBorder,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAWSAccount } from '../contexts/AWSAccountContext';
import { AWSAccountFormData, AWS_REGIONS } from '../types/aws';
import toast from 'react-hot-toast';

interface AWSAccountManagerProps {
  onAccountSelect?: (accountId: string) => void;
  showSelector?: boolean;
}

export const AWSAccountManager: React.FC<AWSAccountManagerProps> = ({
  onAccountSelect,
  showSelector = false,
}) => {
  const {
    accounts,
    selectedAccount,
    isLoading,
    addAccount,
    updateAccount,
    deleteAccount,
    selectAccount,
    setDefaultAccount,
    validateCredentials,
  } = useAWSAccount();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuAccountId, setMenuAccountId] = useState<string | null>(null);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [isValidating, setIsValidating] = useState(false);

  const [formData, setFormData] = useState<AWSAccountFormData>({
    name: '',
    accountId: '',
    accessKeyId: '',
    secretAccessKey: '',
    region: 'us-east-1',
    sessionToken: '',
    description: '',
    isDefault: false,
  });

  const handleOpenDialog = (accountId?: string) => {
    if (accountId) {
      const account = accounts.find(acc => acc.id === accountId);
      if (account) {
        setFormData({
          name: account.name,
          accountId: account.accountId,
          accessKeyId: account.accessKeyId,
          secretAccessKey: account.secretAccessKey,
          region: account.region,
          sessionToken: account.sessionToken || '',
          description: account.description || '',
          isDefault: account.isDefault,
        });
        setEditingAccount(accountId);
      }
    } else {
      setFormData({
        name: '',
        accountId: '',
        accessKeyId: '',
        secretAccessKey: '',
        region: 'us-east-1',
        sessionToken: '',
        description: '',
        isDefault: accounts.length === 0,
      });
      setEditingAccount(null);
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingAccount(null);
    setIsValidating(false);
  };

  const handleSubmit = async () => {
    try {
      setIsValidating(true);

      if (editingAccount) {
        await updateAccount(editingAccount, formData);
      } else {
        await addAccount(formData);
      }

      handleCloseDialog();
    } catch (error) {
      // Erro já tratado no contexto
    } finally {
      setIsValidating(false);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, accountId: string) => {
    setMenuAnchor(event.currentTarget);
    setMenuAccountId(accountId);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setMenuAccountId(null);
  };

  const handleSetDefault = async (accountId: string) => {
    try {
      await setDefaultAccount(accountId);
      handleMenuClose();
    } catch (error) {
      // Erro já tratado no contexto
    }
  };

  const handleDelete = async (accountId: string) => {
    if (window.confirm('Tem certeza que deseja deletar esta conta AWS?')) {
      try {
        await deleteAccount(accountId);
        handleMenuClose();
      } catch (error) {
        // Erro já tratado no contexto
      }
    }
  };

  const toggleSecretVisibility = (accountId: string) => {
    setShowSecrets(prev => ({
      ...prev,
      [accountId]: !prev[accountId],
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'error': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle color="success" />;
      case 'error': return <Error color="error" />;
      default: return <CloudQueue />;
    }
  };

  const maskSecret = (secret: string, show: boolean) => {
    if (show) return secret;
    return secret.replace(/./g, '•');
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <Typography>Carregando contas AWS...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5" component="h2">
          Contas AWS
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Adicionar Conta
        </Button>
      </Box>

      {/* Seletor de Conta (se habilitado) */}
      {showSelector && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Conta Selecionada
            </Typography>
            {selectedAccount ? (
              <Box display="flex" alignItems="center" gap={2}>
                {getStatusIcon(selectedAccount.status)}
                <Box>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedAccount.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedAccount.accountId} • {selectedAccount.region}
                  </Typography>
                </Box>
                {selectedAccount.isDefault && (
                  <Chip
                    icon={<Star />}
                    label="Padrão"
                    size="small"
                    color="primary"
                  />
                )}
              </Box>
            ) : (
              <Alert severity="warning">
                Nenhuma conta selecionada. Selecione uma conta para continuar.
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Lista de Contas */}
      {accounts.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <CloudQueue sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Nenhuma conta AWS configurada
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Adicione uma conta AWS para começar a usar o MCP
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
              >
                Adicionar Primeira Conta
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {accounts.map((account) => (
            <Grid item xs={12} md={6} key={account.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  sx={{
                    cursor: showSelector ? 'pointer' : 'default',
                    border: selectedAccount?.id === account.id ? 2 : 1,
                    borderColor: selectedAccount?.id === account.id ? 'primary.main' : 'divider',
                    '&:hover': showSelector ? {
                      boxShadow: 4,
                    } : {},
                  }}
                  onClick={() => {
                    if (showSelector && onAccountSelect) {
                      selectAccount(account);
                      onAccountSelect(account.id);
                    }
                  }}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Box flex={1}>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          {getStatusIcon(account.status)}
                          <Typography variant="h6" component="h3">
                            {account.name}
                          </Typography>
                          {account.isDefault && (
                            <Chip
                              icon={<Star />}
                              label="Padrão"
                              size="small"
                              color="primary"
                            />
                          )}
                        </Box>

                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Account ID: {account.accountId}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Região: {account.region}
                        </Typography>

                        {account.description && (
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {account.description}
                          </Typography>
                        )}

                        <Box mt={2}>
                          <Typography variant="caption" display="block">
                            Access Key: {maskSecret(account.accessKeyId, showSecrets[account.id])}
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSecretVisibility(account.id);
                              }}
                            >
                              {showSecrets[account.id] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </Typography>
                        </Box>

                        <Chip
                          label={account.status}
                          size="small"
                          color={getStatusColor(account.status) as any}
                          sx={{ mt: 1 }}
                        />
                      </Box>

                      <IconButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMenuOpen(e, account.id);
                        }}
                      >
                        <MoreVert />
                      </IconButton>
                    </Box>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Menu de Ações */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuList>
          <ListItem
            button
            onClick={() => {
              if (menuAccountId) {
                handleOpenDialog(menuAccountId);
              }
            }}
          >
            <ListItemIcon>
              <Edit />
            </ListItemIcon>
            <ListItemText primary="Editar" />
          </ListItem>
          
          <ListItem
            button
            onClick={() => {
              if (menuAccountId) {
                handleSetDefault(menuAccountId);
              }
            }}
          >
            <ListItemIcon>
              <Star />
            </ListItemIcon>
            <ListItemText primary="Definir como Padrão" />
          </ListItem>

          <Divider />

          <ListItem
            button
            onClick={() => {
              if (menuAccountId) {
                handleDelete(menuAccountId);
              }
            }}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <Delete color="error" />
            </ListItemIcon>
            <ListItemText primary="Deletar" />
          </ListItem>
        </MenuList>
      </Menu>

      {/* Dialog de Adicionar/Editar */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingAccount ? 'Editar Conta AWS' : 'Adicionar Conta AWS'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nome da Conta"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Account ID"
                value={formData.accountId}
                onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Access Key ID"
                value={formData.accessKeyId}
                onChange={(e) => setFormData({ ...formData, accessKeyId: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Secret Access Key"
                type="password"
                value={formData.secretAccessKey}
                onChange={(e) => setFormData({ ...formData, secretAccessKey: e.target.value })}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Região</InputLabel>
                <Select
                  value={formData.region}
                  label="Região"
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                >
                  {AWS_REGIONS.map((region) => (
                    <MenuItem key={region.value} value={region.value}>
                      {region.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Session Token (Opcional)"
                value={formData.sessionToken}
                onChange={(e) => setFormData({ ...formData, sessionToken: e.target.value })}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Descrição (Opcional)"
                multiline
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                  />
                }
                label="Definir como conta padrão"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={isValidating || !formData.name || !formData.accessKeyId || !formData.secretAccessKey}
          >
            {isValidating ? 'Validando...' : editingAccount ? 'Atualizar' : 'Adicionar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};