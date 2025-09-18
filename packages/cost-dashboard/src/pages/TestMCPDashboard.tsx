import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Alert,
} from '@mui/material';
import {
  CloudQueue,
} from '@mui/icons-material';

export const TestMCPDashboard: React.FC = () => {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          MCP AWS Assessment Platform - Teste
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Sistema SaaS integrado com Model Context Protocols para análise automatizada de infraestrutura AWS
        </Typography>
      </Box>

      <Alert severity="success" sx={{ mb: 4 }}>
        <strong>Sistema funcionando!</strong> 
        Se você está vendo esta mensagem, o sistema está carregando corretamente.
      </Alert>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <CloudQueue color="primary" sx={{ fontSize: 40 }} />
          <Typography variant="h5">
            Dashboard MCP Carregado com Sucesso
          </Typography>
        </Box>
        
        <Typography variant="body1" sx={{ mb: 3 }}>
          Este é um teste para verificar se o sistema está funcionando corretamente.
          Se você consegue ver esta página, significa que:
        </Typography>
        
        <ul>
          <li>O servidor Vite está rodando na porta 9000</li>
          <li>As rotas estão configuradas corretamente</li>
          <li>Os componentes React estão sendo renderizados</li>
          <li>O Material-UI está funcionando</li>
        </ul>

        <Box sx={{ mt: 3 }}>
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<CloudQueue />}
            onClick={() => alert('Botão funcionando!')}
          >
            Testar Interação
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default TestMCPDashboard;