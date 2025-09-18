import { AssessmentTask, AssessmentResult, Finding, Recommendation, AWSResource } from '../types';
export interface ComplianceFramework {
    id: string;
    name: string;
    version: string;
    description: string;
    controls: ComplianceControl[];
}
export interface ComplianceControl {
    id: string;
    frameworkId: string;
    title: string;
    description: string;
    category: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    requirements: string[];
    checks: ComplianceCheck[];
}
export interface ComplianceCheck {
    id: string;
    name: string;
    description: string;
    resourceTypes: string[];
    check: (resource: AWSResource, context: ComplianceContext) => Promise<ComplianceResult>;
}
export interface ComplianceContext {
    frameworks: string[];
    region: string;
    account: string;
    organizationPolicies: Record<string, any>;
    industryRequirements: string[];
}
export interface ComplianceResult {
    controlId: string;
    status: 'compliant' | 'non-compliant' | 'not-applicable' | 'manual-review';
    findings: Finding[];
    evidence: string[];
    recommendations: Recommendation[];
}
export interface ComplianceAnalysisResult {
    overallScore: number;
    complianceStatus: 'compliant' | 'non-compliant' | 'partial';
    findings: Finding[];
    recommendations: Recommendation[];
    frameworks: {
        [frameworkId: string]: {
            score: number;
            status: 'compliant' | 'non-compliant' | 'partial';
            controlsTotal: number;
            controlsCompliant: number;
            controlsNonCompliant: number;
            controlsManualReview: number;
        };
    };
    metrics: {
        resourcesAnalyzed: number;
        controlsEvaluated: number;
        complianceIssues: number;
        criticalFindings: number;
    };
}
export declare class ComplianceAgent {
    private frameworks;
    private checks;
    constructor();
    executeAssessment(task: AssessmentTask): Promise<AssessmentResult>;
    private buildComplianceContext;
    private getOrganizationPolicies;
    private getIndustryRequirements;
    private analyzeCompliance;
    private initializeFrameworks;
    private initializeChecks;
}
