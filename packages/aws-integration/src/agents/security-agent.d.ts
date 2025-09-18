import { AWSConnector } from '../aws-connector.js';
import { AssessmentTask, AssessmentResult, SecurityFinding, ComplianceFramework, VulnerabilityAssessment, ThreatIntelligence } from '../types.js';
export interface SecurityRule {
    id: string;
    name: string;
    description: string;
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    category: 'access-control' | 'encryption' | 'network' | 'logging' | 'compliance' | 'configuration';
    service: string;
    resourceType?: string;
    complianceFrameworks: string[];
    enabled: boolean;
    check: (resource: any, context: SecurityContext) => Promise<SecurityFinding[]>;
}
export interface SecurityContext {
    accountId: string;
    region: string;
    organizationInfo?: any;
    complianceRequirements: string[];
    threatIntelligence: ThreatIntelligence;
}
export interface SecurityMetrics {
    totalFindings: number;
    criticalFindings: number;
    highFindings: number;
    mediumFindings: number;
    lowFindings: number;
    complianceScore: number;
    securityScore: number;
    trendsOverTime: {
        date: string;
        score: number;
        findings: number;
    }[];
}
export declare class SecurityAgent {
    private connector;
    private rules;
    private complianceFrameworks;
    constructor(connector: AWSConnector);
    private initializeComplianceFrameworks;
    private initializeSecurityRules;
    private addRule;
    executeAssessment(task: AssessmentTask): Promise<AssessmentResult>;
    private executeRule;
    private checkUnrestrictedSSH;
    private checkUnrestrictedRDP;
    private checkIMDSv2Required;
    private checkPublicIPAssignment;
    private checkS3PublicAccess;
    private checkS3SSLRequestsOnly;
    private checkS3ServerSideEncryption;
    private checkRDSEncryption;
    private checkRDSPublicAccess;
    private checkRootAccessKeys;
    private checkPasswordPolicy;
    private checkCloudTrailEnabled;
    private generateRecommendations;
    private calculateSecurityMetrics;
    private getThreatIntelligence;
    getSecurityRules(): SecurityRule[];
    getComplianceFrameworks(): ComplianceFramework[];
    enableRule(ruleId: string): boolean;
    disableRule(ruleId: string): boolean;
    getVulnerabilityAssessment(accountId: string): Promise<VulnerabilityAssessment>;
}
