import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { useAuth } from './contexts/AuthContext';
import { AWSAccountProvider } from './contexts/AWSAccountContext';
import { Layout } from './components/Layout/Layout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ClientsPage } from './pages/ClientsPage';
import ClientDetailPage from './pages/ClientDetailPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { MCPDashboard } from './pages/MCPDashboard';
import { TestMCPDashboard } from './pages/TestMCPDashboard';
import { SimpleMCPDashboard } from './pages/SimpleMCPDashboard';
import MCPToolsPage from './pages/MCPToolsPage';
import { LoadingSpinner } from './components/UI/LoadingSpinner';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <LoadingSpinner size={60} />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/mcp" replace /> : <LoginPage />
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/mcp" replace />} />
        <Route path="test" element={<TestMCPDashboard />} />
        <Route path="mcp" element={<SimpleMCPDashboard />} />
        <Route path="mcp-tools" element={<MCPToolsPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="clients/:clientId" element={<ClientDetailPage />} />
        <Route path="analysis" element={<AnalysisPage />} />
        <Route path="analysis/:analysisId" element={<AnalysisPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/mcp" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AWSAccountProvider>
      <AppRoutes />
    </AWSAccountProvider>
  );
};

export default App;