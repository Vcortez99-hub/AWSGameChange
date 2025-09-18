import { AWSCredentials, CostAnalysisRequest, MCPResponse } from '../services/mcpService';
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
export declare function useMCP(): [MCPState, MCPOperations];
export default useMCP;
