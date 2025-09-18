import { useState, useEffect, useCallback } from 'react';
import mcpService, { AWSCredentials, CostAnalysisRequest, MCPResponse } from '../services/mcpService';
import { useAWSAccount } from '../contexts/AWSAccountContext';

export interface MCPState {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  awsConnected: boolean;
}

export interface MCPOperations {
  connect: () => Promise<boolean>;
  disconnect: () => Promise<void>;
  initializeAWS: (credentials: AWSCredentials) => Promise<MCPResponse>;
  getCostData: (request: CostAnalysisRequest) => Promise<MCPResponse>;
  getReservationRecommendations: (service: string) => Promise<MCPResponse>;
  getRightsizingRecommendations: () => Promise<MCPResponse>;
  getResourceInventory: () => Promise<MCPResponse>;
  getUsageMetrics: (resourceType: string, resourceId: string, startTime: string, endTime: string) => Promise<MCPResponse>;
}

export function useMCP(): [MCPState, MCPOperations] {
  const { selectedAccount } = useAWSAccount();
  const [state, setState] = useState<MCPState>({
    isConnected: false,
    isLoading: false,
    error: null,
    awsConnected: false,
  });

  // Conectar ao MCP Server com credenciais da conta selecionada
  const connect = useCallback(async (): Promise<boolean> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const success = await mcpService.connect(selectedAccount?.credentials);
      setState(prev => ({
        ...prev,
        isConnected: success,
        isLoading: false,
        error: success ? null : 'Failed to connect to MCP Server'
      }));
      return success;
    } catch (error) {
      setState(prev => ({
        ...prev,
        isConnected: false,
        isLoading: false,
        error: error.message
      }));
      return false;
    }
  }, [selectedAccount]);

  // Reconectar quando a conta selecionada mudar
  useEffect(() => {
    if (selectedAccount && state.isConnected) {
      mcpService.updateCredentials(selectedAccount.credentials);
    }
  }, [selectedAccount, state.isConnected]);

  // Desconectar do MCP Server
  const disconnect = useCallback(async (): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      await mcpService.disconnect();
      setState(prev => ({
        ...prev,
        isConnected: false,
        awsConnected: false,
        isLoading: false,
        error: null
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message
      }));
    }
  }, []);

  // Inicializar conexão AWS
  const initializeAWS = useCallback(async (credentials: AWSCredentials): Promise<MCPResponse> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await mcpService.initializeAWSConnection(credentials);
      setState(prev => ({
        ...prev,
        awsConnected: response.success,
        isLoading: false,
        error: response.success ? null : response.error || 'Failed to initialize AWS connection'
      }));
      return response;
    } catch (error) {
      const errorMessage = error.message;
      setState(prev => ({
        ...prev,
        awsConnected: false,
        isLoading: false,
        error: errorMessage
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  // Obter dados de custo
  const getCostData = useCallback(async (request: CostAnalysisRequest): Promise<MCPResponse> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await mcpService.getCostAndUsage(request);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: response.success ? null : response.error || 'Failed to get cost data'
      }));
      return response;
    } catch (error) {
      const errorMessage = error.message;
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  // Obter recomendações de reserva
  const getReservationRecommendations = useCallback(async (service: string): Promise<MCPResponse> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await mcpService.getReservationRecommendations(service);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: response.success ? null : response.error || 'Failed to get reservation recommendations'
      }));
      return response;
    } catch (error) {
      const errorMessage = error.message;
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  // Obter recomendações de rightsizing
  const getRightsizingRecommendations = useCallback(async (): Promise<MCPResponse> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await mcpService.getRightsizingRecommendations();
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: response.success ? null : response.error || 'Failed to get rightsizing recommendations'
      }));
      return response;
    } catch (error) {
      const errorMessage = error.message;
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  // Obter inventário de recursos
  const getResourceInventory = useCallback(async (): Promise<MCPResponse> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await mcpService.getResourceInventory();
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: response.success ? null : response.error || 'Failed to get resource inventory'
      }));
      return response;
    } catch (error) {
      const errorMessage = error.message;
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  // Obter métricas de uso
  const getUsageMetrics = useCallback(async (
    resourceType: string,
    resourceId: string,
    startTime: string,
    endTime: string
  ): Promise<MCPResponse> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await mcpService.getUsageMetrics(resourceType, resourceId, startTime, endTime);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: response.success ? null : response.error || 'Failed to get usage metrics'
      }));
      return response;
    } catch (error) {
      const errorMessage = error.message;
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  // Auto-conectar na inicialização
  useEffect(() => {
    connect();
  }, [connect]);

  // Verificar status da conexão periodicamente
  useEffect(() => {
    const interval = setInterval(() => {
      const isActive = mcpService.isConnectionActive();
      setState(prev => {
        if (prev.isConnected !== isActive) {
          return { ...prev, isConnected: isActive };
        }
        return prev;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const operations: MCPOperations = {
    connect,
    disconnect,
    initializeAWS,
    getCostData,
    getReservationRecommendations,
    getRightsizingRecommendations,
    getResourceInventory,
    getUsageMetrics,
  };

  return [state, operations];
}

export default useMCP;