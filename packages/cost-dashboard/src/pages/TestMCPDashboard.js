"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestMCPDashboard = void 0;
const react_1 = __importDefault(require("react"));
const material_1 = require("@mui/material");
const icons_material_1 = require("@mui/icons-material");
const TestMCPDashboard = () => {
    return (<material_1.Container maxWidth="xl" sx={{ py: 4 }}>
      <material_1.Box sx={{ mb: 4 }}>
        <material_1.Typography variant="h4" gutterBottom>
          MCP AWS Assessment Platform - Teste
        </material_1.Typography>
        <material_1.Typography variant="subtitle1" color="text.secondary">
          Sistema SaaS integrado com Model Context Protocols para análise automatizada de infraestrutura AWS
        </material_1.Typography>
      </material_1.Box>

      <material_1.Alert severity="success" sx={{ mb: 4 }}>
        <strong>Sistema funcionando!</strong> 
        Se você está vendo esta mensagem, o sistema está carregando corretamente.
      </material_1.Alert>

      <material_1.Paper sx={{ p: 3 }}>
        <material_1.Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <icons_material_1.CloudQueue color="primary" sx={{ fontSize: 40 }}/>
          <material_1.Typography variant="h5">
            Dashboard MCP Carregado com Sucesso
          </material_1.Typography>
        </material_1.Box>
        
        <material_1.Typography variant="body1" sx={{ mb: 3 }}>
          Este é um teste para verificar se o sistema está funcionando corretamente.
          Se você consegue ver esta página, significa que:
        </material_1.Typography>
        
        <ul>
          <li>O servidor Vite está rodando na porta 9000</li>
          <li>As rotas estão configuradas corretamente</li>
          <li>Os componentes React estão sendo renderizados</li>
          <li>O Material-UI está funcionando</li>
        </ul>

        <material_1.Box sx={{ mt: 3 }}>
          <material_1.Button variant="contained" color="primary" startIcon={<icons_material_1.CloudQueue />} onClick={() => alert('Botão funcionando!')}>
            Testar Interação
          </material_1.Button>
        </material_1.Box>
      </material_1.Paper>
    </material_1.Container>);
};
exports.TestMCPDashboard = TestMCPDashboard;
exports.default = exports.TestMCPDashboard;
//# sourceMappingURL=TestMCPDashboard.js.map