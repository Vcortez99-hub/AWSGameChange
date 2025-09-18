import { AWSResource } from '../aws/resource-manager.js';
export interface SecurityFinding {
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
    impact: string;
    remediation: string;
    references?: string[];
    tags?: string[];
    metadata?: any;
}
export interface SecurityRule {
    id: string;
    name: string;
    description: string;
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    category: string;
    frameworks: string[];
    resourceTypes: string[];
    evaluate: (resource: AWSResource) => SecurityFinding | null;
}
export declare class SecurityAnalyzer {
    private rules;
    constructor();
    private initializeRules;
    analyzeResources(resources: AWSResource[]): Promise<SecurityFinding[]>;
    analyze(options: {
        accountId: string;
        complianceFrameworks?: string[];
    }): Promise<any>;
    getRules(): SecurityRule[];
    getRulesByFramework(framework: string): SecurityRule[];
    getRulesByCategory(category: string): SecurityRule[];
}
