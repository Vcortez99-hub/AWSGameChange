import { AWSResource } from '../aws/resource-manager.js';
export interface CostFinding {
    id: string;
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    title: string;
    description: string;
    resource: {
        id: string;
        type: string;
        service: string;
        region: string;
    };
    potentialSavings: number;
    remediation: string;
    references?: string[];
    tags?: string[];
    metadata?: any;
}
export interface CostRule {
    id: string;
    name: string;
    description: string;
    category: string;
    resourceTypes: string[];
    evaluate: (resource: AWSResource) => CostFinding | null;
}
export declare class CostAnalyzer {
    private rules;
    private pricingData;
    constructor();
    private initializePricingData;
    private initializeRules;
    private calculateLambdaCost;
    analyzeResources(resources: AWSResource[]): Promise<CostFinding[]>;
    analyze(options: {
        accountId: string;
        timeRange?: string;
    }): Promise<any>;
    getRules(): CostRule[];
    getRulesByCategory(category: string): CostRule[];
    generateCostReport(accountId: string, timeRange?: string): Promise<any>;
}
