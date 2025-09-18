import { ScanResult } from '../aws/resource-manager.js';
export interface AssessmentResult {
    id: string;
    accountId: string;
    timestamp: Date;
    overallScore: number;
    summary: AssessmentSummary;
    findings: Finding[];
    recommendations: Recommendation[];
    metadata: {
        scanDuration: number;
        assessmentDuration: number;
        resourcesAnalyzed: number;
        rulesEvaluated: number;
    };
}
export interface AssessmentSummary {
    security: {
        score: number;
        criticalFindings: number;
        highFindings: number;
        mediumFindings: number;
        lowFindings: number;
    };
    cost: {
        score: number;
        potentialSavings: number;
        wastedResources: number;
        optimizationOpportunities: number;
    };
    performance: {
        score: number;
        bottlenecks: number;
        underutilizedResources: number;
        scalabilityIssues: number;
    };
    compliance: {
        score: number;
        frameworks: string[];
        passedChecks: number;
        failedChecks: number;
    };
}
export interface Finding {
    id: string;
    type: 'security' | 'cost' | 'performance' | 'compliance';
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    title: string;
    description: string;
    resource: {
        id: string;
        type: string;
        service: string;
        region: string;
    };
    impact: string;
    remediation: string;
    references: string[];
    tags: string[];
    metadata: any;
}
export interface Recommendation {
    id: string;
    category: 'security' | 'cost' | 'performance' | 'architecture';
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
    benefits: string[];
    implementation: {
        effort: 'low' | 'medium' | 'high';
        timeline: string;
        steps: string[];
        automation: boolean;
    };
    impact: {
        cost: number;
        security: number;
        performance: number;
    };
    resources: string[];
}
export declare class AssessmentEngine {
    private securityAnalyzer;
    private costAnalyzer;
    private performanceAnalyzer;
    private assessmentHistory;
    constructor();
    runAssessment(scanResult: ScanResult): Promise<AssessmentResult>;
    private initializeSummary;
    private convertSecurityFindings;
    private convertCostFindings;
    private convertPerformanceFindings;
    private generateSummary;
    private calculateSecurityScore;
    private calculateCostScore;
    private calculatePerformanceScore;
    private calculateComplianceScore;
    private calculateOverallScore;
    private generateRecommendations;
    private getTotalRulesEvaluated;
    getAssessmentHistory(): Promise<AssessmentResult[]>;
    getAssessment(assessmentId: string): Promise<AssessmentResult | null>;
}
