"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.useMCP = useMCP;
const react_1 = require("react");
const mcpService_1 = __importDefault(require("../services/mcpService"));
function useMCP() {
    const [state, setState] = (0, react_1.useState)({
        isConnected: false,
        isLoading: false,
        error: null,
        awsConnected: false,
    });
    // Conectar ao MCP Server
    const connect = (0, react_1.useCallback)(async () => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const success = await mcpService_1.default.connect();
            setState(prev => ({
                ...prev,
                isConnected: success,
                isLoading: false,
                error: success ? null : 'Failed to connect to MCP Server'
            }));
            return success;
        }
        catch (error) {
            setState(prev => ({
                ...prev,
                isConnected: false,
                isLoading: false,
                error: error.message
            }));
            return false;
        }
    }, []);
    // Desconectar do MCP Server
    const disconnect = (0, react_1.useCallback)(async () => {
        setState(prev => ({ ...prev, isLoading: true }));
        try {
            await mcpService_1.default.disconnect();
            setState(prev => ({
                ...prev,
                isConnected: false,
                awsConnected: false,
                isLoading: false,
                error: null
            }));
        }
        catch (error) {
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: error.message
            }));
        }
    }, []);
    // Inicializar conexão AWS
    const initializeAWS = (0, react_1.useCallback)(async (credentials) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const response = await mcpService_1.default.initializeAWSConnection(credentials);
            setState(prev => ({
                ...prev,
                awsConnected: response.success,
                isLoading: false,
                error: response.success ? null : response.error || 'Failed to initialize AWS connection'
            }));
            return response;
        }
        catch (error) {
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
    const getCostData = (0, react_1.useCallback)(async (request) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const response = await mcpService_1.default.getCostAndUsage(request);
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: response.success ? null : response.error || 'Failed to get cost data'
            }));
            return response;
        }
        catch (error) {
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
    const getReservationRecommendations = (0, react_1.useCallback)(async (service) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const response = await mcpService_1.default.getReservationRecommendations(service);
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: response.success ? null : response.error || 'Failed to get reservation recommendations'
            }));
            return response;
        }
        catch (error) {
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
    const getRightsizingRecommendations = (0, react_1.useCallback)(async () => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const response = await mcpService_1.default.getRightsizingRecommendations();
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: response.success ? null : response.error || 'Failed to get rightsizing recommendations'
            }));
            return response;
        }
        catch (error) {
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
    const getResourceInventory = (0, react_1.useCallback)(async () => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const response = await mcpService_1.default.getResourceInventory();
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: response.success ? null : response.error || 'Failed to get resource inventory'
            }));
            return response;
        }
        catch (error) {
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
    const getUsageMetrics = (0, react_1.useCallback)(async (resourceType, resourceId, startTime, endTime) => {
        setState(prev => ({ ...prev, isLoading: true, error: null }));
        try {
            const response = await mcpService_1.default.getUsageMetrics(resourceType, resourceId, startTime, endTime);
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: response.success ? null : response.error || 'Failed to get usage metrics'
            }));
            return response;
        }
        catch (error) {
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
    (0, react_1.useEffect)(() => {
        connect();
    }, [connect]);
    // Verificar status da conexão periodicamente
    (0, react_1.useEffect)(() => {
        const interval = setInterval(() => {
            const isActive = mcpService_1.default.isConnectionActive();
            setState(prev => {
                if (prev.isConnected !== isActive) {
                    return { ...prev, isConnected: isActive };
                }
                return prev;
            });
        }, 5000);
        return () => clearInterval(interval);
    }, []);
    const operations = {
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
exports.default = useMCP;
//# sourceMappingURL=useMCP.js.map