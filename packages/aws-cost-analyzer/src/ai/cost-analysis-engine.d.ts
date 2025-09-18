interface AIProvider {
    name: 'openai' | 'anthropic';
    apiKey: string;
    model?: string;
}
interface CostData {
    totalCost: number;
    services: Array<{
        serviceName: string;
        cost: number;
        usage: any;
    }>;
    timeRange: {
        start: string;
        end: string;
    };
    recommendations?: any[];
    inventory?: any;
    metrics?: any[];
}
interface AnalysisResult {
    summary: {
        totalCost: number;
        costTrend: 'increasing' | 'decreasing' | 'stable';
        topCostDrivers: string[];
        potentialSavings: number;
    };
    insights: {
        category: 'cost-optimization' | 'usage-pattern' | 'security' | 'performance';
        title: string;
        description: string;
        impact: 'high' | 'medium' | 'low';
        recommendation: string;
        estimatedSavings?: number;
    }[];
    recommendations: {
        type: 'immediate' | 'short-term' | 'long-term';
        priority: 'high' | 'medium' | 'low';
        action: string;
        description: string;
        estimatedSavings: number;
        effort: 'low' | 'medium' | 'high';
        riskLevel: 'low' | 'medium' | 'high';
    }[];
    alerts: {
        severity: 'critical' | 'warning' | 'info';
        message: string;
        affectedResources: string[];
    }[];
}
declare class CostAnalysisEngine {
    private openai?;
    private anthropic?;
    private logger;
    private provider;
    constructor(provider: AIProvider);
    private initializeAIProvider;
    analyzeCosts(costData: CostData): Promise<AnalysisResult>;
    private buildAnalysisPrompt;
    private callAI;
    private parseAIResponse;
    private enrichAnalysis;
    private analyzeCostTrend;
    private generateAutomatedRecommendations;
    private analyzeSecurityCosts;
    private createFallbackAnalysis;
    generateReport(analysis: AnalysisResult, format?: 'json' | 'markdown' | 'html'): Promise<string>;
    private generateMarkdownReport;
    private generateHTMLReport;
}
export { CostAnalysisEngine, AIProvider, CostData, AnalysisResult };
