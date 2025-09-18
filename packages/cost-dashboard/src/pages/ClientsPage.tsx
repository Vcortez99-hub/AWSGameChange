import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Fab,
  Skeleton,
  FormControl,
  InputLabel,
  Select,
  MenuItem as SelectMenuItem,
} from '@mui/material';
import {
  Add,
  MoreVert,
  Business,
  AccountBalance,
  TrendingUp,
  Assessment,
  Edit,
  Delete,
  Visibility,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useClient, Client } from '../contexts/ClientContext';

export const ClientsPage: React.FC = () => {
  const { clients, isLoading, addClient, updateClient, deleteClient } = useClient();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    awsAccountId: '',
    awsRegion: 'us-east-1',
  });
  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, client: Client) => {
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
      toast.success('Cliente excluído com sucesso!');
    }
    handleMenuClose();
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.email || !formData.company || !formData.awsAccountId) {
      toast.error('Preencha todos os campos');
      return;
    }

    try {
      if (editMode && selectedClient) {
        updateClient(selectedClient.id, {
          ...formData,
          status: selectedClient.status,
        });
        toast.success('Cliente atualizado com sucesso!');
      } else {
        addClient({
          ...formData,
          status: 'active',
        });
        toast.success('Cliente criado com sucesso!');
      }
      setDialogOpen(false);
      setFormData({ name: '', email: '', company: '', awsAccountId: '', awsRegion: 'us-east-1' });
    } catch (error) {
      toast.error(editMode ? 'Erro ao atualizar cliente' : 'Erro ao criar cliente');
    }
  };
  const getStatusColor = (status: string) => {
    return status === 'active' ? 'success' : 'default';
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  if (isLoading) {
    return (
      <Box p={3}>
        <Typography variant="h4" gutterBottom>
          Clientes
        </Typography>
        <Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid item xs={12} md={6} lg={4} key={index}>
              <Card>
                <CardContent>
                  <Skeleton variant="circular" width={40} height={40} />
                  <Skeleton variant="text" width="80%" />
                  <Skeleton variant="text" width="60%" />
                  <Skeleton variant="rectangular" height={60} />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Clientes ({clients.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleCreateClient}
          sx={{
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            '&:hover': {
              background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
            },
          }}
        >
          Novo Cliente
        </Button>
      </Box>

      <Grid container spacing={3}>
        {clients.map((client, index) => (
          <Grid item xs={12} md={6} lg={4} key={client.id}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card
                sx={{
                  height: '100%',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                  },
                }}
              >
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <Business />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" noWrap>
                          {client.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {client.company}
                        </Typography>
                      </Box>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuClick(e, client)}
                    >
                      <MoreVert />
                    </IconButton>
                  </Box>

                  <Box mb={2}>
                    <Chip
                      label={client.status === 'active' ? 'Ativo' : 'Inativo'}
                      color={getStatusColor(client.status)}
                      size="small"
                    />
                  </Box>

                  <Box mb={2}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Conta AWS: {client.awsAccountId}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Email: {client.email}
                    </Typography>
                  </Box>

                  <Box display="flex" justifyContent="space-between" mb={2}>
                    <Box textAlign="center">
                      <Typography variant="h6" color="primary">
                        {formatCurrency(client.totalCost)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Custo Total
                      </Typography>
                    </Box>
                    <Box textAlign="center">
                      <Typography variant="h6" color="success.main">
                        {formatCurrency(client.potentialSavings)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Economia Potencial
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="caption" color="text.secondary">
                    Última análise: {format(new Date(client.lastAnalysis), 'dd/MM/yyyy HH:mm')}
                  </Typography>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleMenuClose}>
          <Visibility sx={{ mr: 1 }} />
          Ver Detalhes
        </MenuItem>
        <MenuItem onClick={handleMenuClose}>
          <Assessment sx={{ mr: 1 }} />
          Nova Análise
        </MenuItem>
        <MenuItem onClick={handleEditClient}>
          <Edit sx={{ mr: 1 }} />
          Editar
        </MenuItem>
        <MenuItem onClick={handleDeleteClient} sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} />
          Excluir
        </MenuItem>
      </Menu>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? 'Editar Cliente' : 'Novo Cliente'}</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Nome"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Empresa"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="ID da Conta AWS"
              value={formData.awsAccountId}
              onChange={(e) => setFormData({ ...formData, awsAccountId: e.target.value })}
              margin="normal"
              required
              helperText="ID de 12 dígitos da conta AWS"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Região AWS</InputLabel>
              <Select
                value={formData.awsRegion}
                label="Região AWS"
                onChange={(e) => setFormData({ ...formData, awsRegion: e.target.value })}
              >
                <SelectMenuItem value="us-east-1">US East (N. Virginia)</SelectMenuItem>
                <SelectMenuItem value="us-west-2">US West (Oregon)</SelectMenuItem>
                <SelectMenuItem value="eu-west-1">Europe (Ireland)</SelectMenuItem>
                <SelectMenuItem value="ap-southeast-1">Asia Pacific (Singapore)</SelectMenuItem>
                <SelectMenuItem value="sa-east-1">South America (São Paulo)</SelectMenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
          >
            {editMode ? 'Atualizar Cliente' : 'Criar Cliente'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ClientsPage;