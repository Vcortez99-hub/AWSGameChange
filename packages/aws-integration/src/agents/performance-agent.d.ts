import { AssessmentTask, AssessmentResult, Finding, Recommendation, AWSResource, PerformanceMetrics } from '../types';
export interface PerformanceRule {
    id: string;
    name: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    category: 'compute' | 'storage' | 'network' | 'database' | 'cache';
    check: (resource: AWSResource, context: PerformanceContext) => Promise<Finding[]>;
}
export interface PerformanceContext {
    metrics: PerformanceMetrics;
    thresholds: {
        cpuUtilization: number;
        memoryUtilization: number;
        diskUtilization: number;
        networkUtilization: number;
        responseTime: number;
        throughput: number;
    };
    timeRange: {
        start: Date;
        end: Date;
    };
    region: string;
    account: string;
}
export interface PerformanceAnalysisResult {
    overallScore: number;
    findings: Finding[];
    recommendations: Recommendation[];
    metrics: {
        resourcesAnalyzed: number;
        performanceIssues: number;
        optimizationOpportunities: number;
        potentialSavings: number;
    };
    categories: {
        compute: {
            score: number;
            issues: number;
        };
        storage: {
            score: number;
            issues: number;
        };
        network: {
            score: number;
            issues: number;
        };
        database: {
            score: number;
            issues: number;
        };
        cache: {
            score: number;
            issues: number;
        };
    };
}
export declare class PerformanceAgent {
    private rules;
    constructor();
    executeAssessment(task: AssessmentTask): Promise<AssessmentResult>;
    private buildPerformanceContext;
    private gatherPerformanceMetrics;
    private analyzePerformance;
    private generateRecommendations;
    private groupFindingsByType;
    private calculatePotentialSavings;
    private initializeRules;
}
