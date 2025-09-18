import { AWSConnector } from '../aws-connector.js';
import { AssessmentTask, AssessmentResult, CostOptimizationOpportunity, UsagePattern } from '../types.js';
export interface CostRule {
    id: string;
    name: string;
    description: string;
    category: 'rightsizing' | 'unused-resources' | 'reserved-instances' | 'storage-optimization' | 'data-transfer' | 'scheduling';
    service: string;
    resourceType?: string;
    enabled: boolean;
    potentialSavings: 'high' | 'medium' | 'low';
    check: (resource: any, context: CostContext) => Promise<CostOptimizationOpportunity[]>;
}
export interface CostContext {
    accountId: string;
    region: string;
    timeRange: {
        start: Date;
        end: Date;
    };
    usagePatterns: Map<string, UsagePattern>;
    costData: any;
    reservedInstances: any[];
    savingsPlans: any[];
}
export interface ResourceUtilization {
    resourceId: string;
    resourceType: string;
    service: string;
    utilizationMetrics: {
        cpu?: number;
        memory?: number;
        network?: number;
        storage?: number;
        requests?: number;
    };
    timeRange: {
        start: Date;
        end: Date;
    };
    recommendations: string[];
}
export interface CostAnalysisResult {
    totalCost: number;
    costByService: {
        [service: string]: number;
    };
    costByRegion: {
        [region: string]: number;
    };
    costTrends: {
        date: string;
        cost: number;
    }[];
    optimizationOpportunities: CostOptimizationOpportunity[];
    potentialSavings: number;
    utilizationAnalysis: ResourceUtilization[];
}
export declare class CostAgent {
    private connector;
    private rules;
    constructor(connector: AWSConnector);
    private initializeCostRules;
    private addRule;
    executeAssessment(task: AssessmentTask): Promise<AssessmentResult>;
    private enrichCostContext;
    private getCostAndUsageData;
    private getReservedInstancesData;
    private getUsagePatterns;
    private executeRule;
    private checkUnderutilizedEC2Instances;
    private checkStoppedEC2Instances;
    private checkUnattachedEBSVolumes;
    private checkOldEBSSnapshots;
    private checkReservedInstanceOpportunities;
    private checkUnderutilizedRDSInstances;
    private checkIdleRDSInstances;
    private checkS3StorageClassOptimization;
    private checkIncompleteMultipartUploads;
    private checkOverProvisionedLambdaFunctions;
    private checkUnusedLambdaFunctions;
    private checkUnusedLogGroups;
    private checkLogRetentionOptimization;
    private checkUnusedLoadBalancers;
    private estimateEC2InstanceCost;
    private estimateRDSInstanceCost;
    private estimateEBSVolumeCost;
    private estimateSnapshotCost;
    private estimateStoppedInstanceCost;
    private estimateReservedInstanceCost;
    private recommendSmallerInstanceType;
    private recommendSmallerRDSInstanceClass;
    private getResourceUtilization;
    private getRDSConnectionMetrics;
    private getInstanceStoppedDuration;
    private getSnapshotAge;
    private mapSavingsPotentialToSeverity;
    private generateCostRecommendations;
    private calculateCostMetrics;
    getCostRules(): CostRule[];
    enableRule(ruleId: string): boolean;
    disableRule(ruleId: string): boolean;
    getCostAnalysis(accountId: string, timeRange?: {
        start: Date;
        end: Date;
    }): Promise<CostAnalysisResult>;
}
