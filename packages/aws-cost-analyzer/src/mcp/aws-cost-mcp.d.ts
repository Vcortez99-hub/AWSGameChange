interface AWSCredentials {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    sessionToken?: string;
}
interface CostAnalysisRequest {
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
declare class AWSCostMCP {
    private costExplorer;
    private cloudWatch;
    private ec2;
    private rds;
    private s3;
    private lambda;
    private organizations;
    constructor(credentials: AWSCredentials);
    getCostAndUsage(request: CostAnalysisRequest): Promise<any>;
    getReservationRecommendations(service: string): Promise<any>;
    getRightsizingRecommendations(): Promise<any>;
    getResourceInventory(): Promise<{
        ec2: any;
        rds: any;
        s3: any;
        lambda: any;
    }>;
    private getEC2Instances;
    private getRDSInstances;
    private getS3Buckets;
    private getLambdaFunctions;
    getUsageMetrics(resourceType: string, resourceId: string, startTime: Date, endTime: Date): Promise<any>;
}
declare const server: any;
export { AWSCostMCP, server };
