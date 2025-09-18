export interface Client {
    id: string;
    name: string;
    email: string;
    awsAccountId: string;
    region: string;
    createdAt: string;
    lastAnalysis?: string;
    status: 'active' | 'inactive';
}
export interface CostAnalysisRequest {
    clientId: string;
    dateRange: {
        start: string;
        end: string;
    };
    services?: string[];
    includeForecasting?: boolean;
    aiProvider?: 'openai' | 'anthropic';
}
export interface CostAnalysisResult {
    id: string;
    clientId: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    totalCost: number;
    potentialSavings: number;
    insights: {
        summary: string;
        keyFindings: string[];
        recommendations: Recommendation[];
        alerts: Alert[];
    };
    serviceBreakdown: ServiceCost[];
    trends: CostTrend[];
    createdAt: string;
    completedAt?: string;
    error?: string;
}
export interface Recommendation {
    id: string;
    title: string;
    description: string;
    category: 'cost-optimization' | 'security' | 'performance' | 'reliability';
    priority: 'high' | 'medium' | 'low';
    estimatedSavings: number;
    effort: 'low' | 'medium' | 'high';
    timeline: string;
    implementation: {
        steps: string[];
        resources: string[];
        risks: string[];
    };
}
export interface Alert {
    id: string;
    severity: 'critical' | 'warning' | 'info';
    title: string;
    message: string;
    category: string;
    timestamp: string;
    resolved: boolean;
}
export interface ServiceCost {
    serviceName: string;
    cost: number;
    percentage: number;
    trend: 'increasing' | 'decreasing' | 'stable';
    recommendations: string[];
}
export interface CostTrend {
    date: string;
    cost: number;
    forecast?: number;
    budget?: number;
}
export interface AuthResponse {
    token: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: string;
    };
}
export interface DashboardMetrics {
    totalCost: number;
    costTrend: 'increasing' | 'decreasing' | 'stable';
    potentialSavings: number;
    activeClients: number;
    runningAnalyses: number;
    recentAnalyses: CostAnalysisResult[];
}
declare class CostAnalyzerAPI {
    private api;
    private baseURL;
    constructor();
    login(email: string, password: string): Promise<AuthResponse>;
    logout(): Promise<void>;
    validateToken(token: string): Promise<any>;
    refreshToken(): Promise<AuthResponse>;
    getDashboardMetrics(): Promise<DashboardMetrics>;
    getClients(): Promise<Client[]>;
    getClient(id: string): Promise<Client>;
    createClient(client: Omit<Client, 'id' | 'createdAt'>): Promise<Client>;
    updateClient(id: string, updates: Partial<Client>): Promise<Client>;
    deleteClient(id: string): Promise<void>;
    startAnalysis(request: CostAnalysisRequest): Promise<{
        analysisId: string;
    }>;
    getAnalysis(id: string): Promise<CostAnalysisResult>;
    getAnalyses(clientId?: string, limit?: number): Promise<CostAnalysisResult[]>;
    cancelAnalysis(id: string): Promise<void>;
    retryAnalysis(id: string): Promise<void>;
    startBatchAnalysis(requests: CostAnalysisRequest[]): Promise<{
        batchId: string;
        analysisIds: string[];
    }>;
    getBatchStatus(batchId: string): Promise<{
        batchId: string;
        status: string;
        completed: number;
        total: number;
        analyses: CostAnalysisResult[];
    }>;
    generateReport(analysisId: string, format?: 'json' | 'markdown' | 'html'): Promise<any>;
    downloadReport(analysisId: string, format?: 'pdf' | 'excel'): Promise<Blob>;
    getRecommendations(analysisId: string): Promise<Recommendation[]>;
    markRecommendationImplemented(recommendationId: string): Promise<void>;
    dismissRecommendation(recommendationId: string, reason?: string): Promise<void>;
    getAlerts(clientId?: string): Promise<Alert[]>;
    markAlertResolved(alertId: string): Promise<void>;
    healthCheck(): Promise<{
        status: string;
        timestamp: string;
        version: string;
    }>;
    isAuthenticated(): boolean;
    getAuthToken(): string | null;
    setAuthToken(token: string): void;
    clearAuthToken(): void;
}
export { CostAnalyzerAPI };
export default CostAnalyzerAPI;
export declare const formatCurrency: (amount: number) => string;
export declare const formatPercentage: (value: number) => string;
export declare const formatDate: (date: string | Date) => string;
export declare const getPriorityColor: (priority: string) => "error" | "warning" | "info";
export declare const getSeverityColor: (severity: string) => "error" | "warning" | "info";
