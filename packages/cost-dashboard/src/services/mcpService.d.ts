export interface AWSCredentials {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    sessionToken?: string;
}
export interface CostAnalysisRequest {
    accountId?: string;
    startDate: string;
    endDate: string;
    granularity: 'DAILY' | 'MONTHLY';
    metrics: string[];
    groupBy?: Array<{
        type: 'DIMENSION' | 'TAG';
        key: string;
    }>;
}
export interface MCPResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
}
declare class MCPService {
    private client;
    private isConnected;
    private transport;
    connect(): Promise<boolean>;
    disconnect(): Promise<void>;
    initializeAWSConnection(credentials: AWSCredentials): Promise<MCPResponse>;
    getCostAndUsage(request: CostAnalysisRequest): Promise<MCPResponse>;
    getReservationRecommendations(service: string): Promise<MCPResponse>;
    getRightsizingRecommendations(): Promise<MCPResponse>;
    getResourceInventory(): Promise<MCPResponse>;
    getUsageMetrics(resourceType: string, resourceId: string, startTime: string, endTime: string): Promise<MCPResponse>;
    isConnectionActive(): boolean;
}
export declare const mcpService: MCPService;
export default mcpService;
