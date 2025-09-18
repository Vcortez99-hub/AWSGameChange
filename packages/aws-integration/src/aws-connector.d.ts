import { AWSAccount, ResourceInventory, AWSService, RegionInfo, OrganizationInfo } from './types.js';
export declare class AWSConnector {
    private accounts;
    private clients;
    private supportedServices;
    private supportedRegions;
    constructor();
    private initializeSupportedServices;
    private initializeSupportedRegions;
    addAccount(account: AWSAccount): Promise<void>;
    private validateCredentials;
    private initializeClientsForAccount;
    private createServiceClient;
    getClient(accountId: string, serviceName: string, region: string): any;
    getAccount(accountId: string): AWSAccount | undefined;
    getAllAccounts(): AWSAccount[];
    removeAccount(accountId: string): boolean;
    scanAccount(accountId: string, options?: {
        regions?: string[];
        services?: string[];
        resourceTypes?: string[];
    }): Promise<ResourceInventory[]>;
    private scanService;
    private scanEC2Resources;
    private scanS3Resources;
    private scanRDSResources;
    private scanLambdaResources;
    private scanIAMResources;
    private convertTagsToObject;
    getSupportedServices(): AWSService[];
    getSupportedRegions(): RegionInfo[];
    getOrganizationInfo(accountId: string): Promise<OrganizationInfo | null>;
    testConnection(accountId: string): Promise<boolean>;
    getConnectionStatus(): {
        [accountId: string]: boolean;
    };
}
