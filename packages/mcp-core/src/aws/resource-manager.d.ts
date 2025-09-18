export interface ScanOptions {
    accountId: string;
    regions: string[];
    services: string[];
    assessmentType: 'full' | 'security' | 'cost' | 'performance';
}
export interface AWSResource {
    id: string;
    type: string;
    region: string;
    service: string;
    name?: string;
    tags?: Record<string, string>;
    metadata: any;
    createdAt?: Date;
    lastModified?: Date;
}
export interface ScanResult {
    accountId: string;
    scanId: string;
    timestamp: Date;
    regions: string[];
    resources: AWSResource[];
    summary: {
        totalResources: number;
        resourcesByService: Record<string, number>;
        resourcesByRegion: Record<string, number>;
    };
}
export declare class AWSResourceManager {
    private clients;
    private credentials;
    constructor();
    private initializeClients;
    scanAccount(options: ScanOptions): Promise<ScanResult>;
    private verifyAccountAccess;
    private scanRegion;
    private shouldScanService;
    private scanEC2Resources;
    private scanS3Resources;
    private scanRDSResources;
    private scanLambdaResources;
    private scanIAMResources;
    private scanCloudFormationResources;
    private convertTags;
    private generateSummary;
    listAccounts(): Promise<any[]>;
}
