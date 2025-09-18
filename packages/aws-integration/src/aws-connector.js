"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AWSConnector = void 0;
const client_ec2_1 = require("@aws-sdk/client-ec2");
class AWSConnector {
    accounts = new Map();
    clients = new Map();
    supportedServices = [];
    supportedRegions = [];
    constructor() {
        this.initializeSupportedServices();
        this.initializeSupportedRegions();
    }
    initializeSupportedServices() {
        this.supportedServices = [
            {
                name: 'ec2',
                displayName: 'Amazon EC2',
                regions: ['*'],
                resourceTypes: ['instance', 'volume', 'snapshot', 'ami', 'security-group', 'key-pair', 'vpc', 'subnet'],
                enabled: true,
                priority: 1,
            },
            {
                name: 's3',
                displayName: 'Amazon S3',
                regions: ['us-east-1'], // S3 is global but accessed through specific regions
                resourceTypes: ['bucket', 'object'],
                enabled: true,
                priority: 1,
            },
            {
                name: 'rds',
                displayName: 'Amazon RDS',
                regions: ['*'],
                resourceTypes: ['db-instance', 'db-cluster', 'db-snapshot', 'db-parameter-group'],
                enabled: true,
                priority: 1,
            },
            {
                name: 'lambda',
                displayName: 'AWS Lambda',
                regions: ['*'],
                resourceTypes: ['function', 'layer', 'event-source-mapping'],
                enabled: true,
                priority: 1,
            },
            {
                name: 'iam',
                displayName: 'AWS IAM',
                regions: ['us-east-1'], // IAM is global
                resourceTypes: ['user', 'role', 'policy', 'group'],
                enabled: true,
                priority: 1,
            },
            {
                name: 'cloudwatch',
                displayName: 'Amazon CloudWatch',
                regions: ['*'],
                resourceTypes: ['alarm', 'dashboard', 'log-group'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'cloudtrail',
                displayName: 'AWS CloudTrail',
                regions: ['*'],
                resourceTypes: ['trail'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'config',
                displayName: 'AWS Config',
                regions: ['*'],
                resourceTypes: ['configuration-recorder', 'delivery-channel', 'config-rule'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'securityhub',
                displayName: 'AWS Security Hub',
                regions: ['*'],
                resourceTypes: ['hub', 'finding', 'insight'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'guardduty',
                displayName: 'Amazon GuardDuty',
                regions: ['*'],
                resourceTypes: ['detector', 'finding'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'inspector',
                displayName: 'Amazon Inspector',
                regions: ['*'],
                resourceTypes: ['assessment-template', 'assessment-run', 'finding'],
                enabled: true,
                priority: 3,
            },
            {
                name: 'cloudformation',
                displayName: 'AWS CloudFormation',
                regions: ['*'],
                resourceTypes: ['stack', 'stack-set'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'elbv2',
                displayName: 'Elastic Load Balancing v2',
                regions: ['*'],
                resourceTypes: ['load-balancer', 'target-group', 'listener'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'autoscaling',
                displayName: 'Amazon EC2 Auto Scaling',
                regions: ['*'],
                resourceTypes: ['auto-scaling-group', 'launch-configuration', 'launch-template'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'route53',
                displayName: 'Amazon Route 53',
                regions: ['us-east-1'], // Route 53 is global
                resourceTypes: ['hosted-zone', 'record-set'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'cloudfront',
                displayName: 'Amazon CloudFront',
                regions: ['us-east-1'], // CloudFront is global
                resourceTypes: ['distribution', 'origin-access-identity'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'apigateway',
                displayName: 'Amazon API Gateway',
                regions: ['*'],
                resourceTypes: ['rest-api', 'stage', 'deployment'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'ecs',
                displayName: 'Amazon ECS',
                regions: ['*'],
                resourceTypes: ['cluster', 'service', 'task-definition'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'eks',
                displayName: 'Amazon EKS',
                regions: ['*'],
                resourceTypes: ['cluster', 'nodegroup'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'redshift',
                displayName: 'Amazon Redshift',
                regions: ['*'],
                resourceTypes: ['cluster', 'parameter-group', 'subnet-group'],
                enabled: true,
                priority: 3,
            },
            {
                name: 'dynamodb',
                displayName: 'Amazon DynamoDB',
                regions: ['*'],
                resourceTypes: ['table', 'backup'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'sns',
                displayName: 'Amazon SNS',
                regions: ['*'],
                resourceTypes: ['topic', 'subscription'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'sqs',
                displayName: 'Amazon SQS',
                regions: ['*'],
                resourceTypes: ['queue'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'kms',
                displayName: 'AWS KMS',
                regions: ['*'],
                resourceTypes: ['key', 'alias'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'secretsmanager',
                displayName: 'AWS Secrets Manager',
                regions: ['*'],
                resourceTypes: ['secret'],
                enabled: true,
                priority: 2,
            },
            {
                name: 'ssm',
                displayName: 'AWS Systems Manager',
                regions: ['*'],
                resourceTypes: ['parameter', 'document', 'patch-baseline'],
                enabled: true,
                priority: 2,
            },
        ];
    }
    initializeSupportedRegions() {
        this.supportedRegions = [
            { code: 'us-east-1', name: 'US East (N. Virginia)', enabled: true, services: ['*'] },
            { code: 'us-east-2', name: 'US East (Ohio)', enabled: true, services: ['*'] },
            { code: 'us-west-1', name: 'US West (N. California)', enabled: true, services: ['*'] },
            { code: 'us-west-2', name: 'US West (Oregon)', enabled: true, services: ['*'] },
            { code: 'eu-west-1', name: 'Europe (Ireland)', enabled: true, services: ['*'] },
            { code: 'eu-west-2', name: 'Europe (London)', enabled: true, services: ['*'] },
            { code: 'eu-west-3', name: 'Europe (Paris)', enabled: true, services: ['*'] },
            { code: 'eu-central-1', name: 'Europe (Frankfurt)', enabled: true, services: ['*'] },
            { code: 'eu-north-1', name: 'Europe (Stockholm)', enabled: true, services: ['*'] },
            { code: 'ap-northeast-1', name: 'Asia Pacific (Tokyo)', enabled: true, services: ['*'] },
            { code: 'ap-northeast-2', name: 'Asia Pacific (Seoul)', enabled: true, services: ['*'] },
            { code: 'ap-southeast-1', name: 'Asia Pacific (Singapore)', enabled: true, services: ['*'] },
            { code: 'ap-southeast-2', name: 'Asia Pacific (Sydney)', enabled: true, services: ['*'] },
            { code: 'ap-south-1', name: 'Asia Pacific (Mumbai)', enabled: true, services: ['*'] },
            { code: 'sa-east-1', name: 'South America (São Paulo)', enabled: true, services: ['*'] },
            { code: 'ca-central-1', name: 'Canada (Central)', enabled: true, services: ['*'] },
        ];
    }
    async addAccount(account) {
        // Validate credentials
        await this.validateCredentials(account.credentials);
        this.accounts.set(account.id, account);
        // Initialize clients for this account
        await this.initializeClientsForAccount(account);
    }
    async validateCredentials(credentials) {
        try {
            const stsClient = new (await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-sts')))).STSClient({
                region: credentials.region,
                credentials: {
                    accessKeyId: credentials.accessKeyId,
                    secretAccessKey: credentials.secretAccessKey,
                    sessionToken: credentials.sessionToken,
                },
            });
            await stsClient.send(new (await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-sts')))).GetCallerIdentityCommand({}));
        }
        catch (error) {
            throw new Error(`Invalid AWS credentials: ${error instanceof Error ? error.message : String(error)}`);
        }
    }
    async initializeClientsForAccount(account) {
        const credentials = {
            accessKeyId: account.credentials.accessKeyId,
            secretAccessKey: account.credentials.secretAccessKey,
            sessionToken: account.credentials.sessionToken,
        };
        for (const region of account.regions) {
            for (const service of this.supportedServices) {
                if (!service.enabled)
                    continue;
                // Skip if service doesn't support this region
                if (!service.regions.includes('*') && !service.regions.includes(region)) {
                    continue;
                }
                const clientKey = `${account.id}-${service.name}-${region}`;
                const client = this.createServiceClient(service.name, region, credentials);
                if (client) {
                    this.clients.set(clientKey, {
                        service: service.name,
                        client,
                        region,
                        accountId: account.id,
                    });
                }
            }
        }
    }
    createServiceClient(serviceName, region, credentials) {
        const config = { region, credentials };
        switch (serviceName) {
            case 'ec2':
                return new client_ec2_1.EC2Client(config);
            case 's3':
                return new client_ec2_1.S3Client(config);
            case 'rds':
                return new client_ec2_1.RDSClient(config);
            case 'lambda':
                return new client_ec2_1.LambdaClient(config);
            case 'iam':
                return new client_ec2_1.IAMClient(config);
            case 'cloudwatch':
                return new client_ec2_1.CloudWatchClient(config);
            case 'cloudtrail':
                return new client_ec2_1.CloudTrailClient(config);
            case 'config':
                return new client_ec2_1.ConfigServiceClient(config);
            case 'securityhub':
                return new client_ec2_1.SecurityHubClient(config);
            case 'guardduty':
                return new client_ec2_1.GuardDutyClient(config);
            case 'inspector':
                return new client_ec2_1.InspectorClient(config);
            case 'cloudformation':
                return new client_ec2_1.CloudFormationClient(config);
            case 'elbv2':
                return new client_ec2_1.ELBv2Client(config);
            case 'autoscaling':
                return new client_ec2_1.AutoScalingClient(config);
            case 'route53':
                return new client_ec2_1.Route53Client(config);
            case 'cloudfront':
                return new client_ec2_1.CloudFrontClient(config);
            case 'apigateway':
                return new client_ec2_1.APIGatewayClient(config);
            case 'ecs':
                return new client_ec2_1.ECSClient(config);
            case 'eks':
                return new client_ec2_1.EKSClient(config);
            case 'redshift':
                return new client_ec2_1.RedshiftClient(config);
            case 'dynamodb':
                return new client_ec2_1.DynamoDBClient(config);
            case 'sns':
                return new client_ec2_1.SNSClient(config);
            case 'sqs':
                return new client_ec2_1.SQSClient(config);
            case 'kms':
                return new client_ec2_1.KMSClient(config);
            case 'secretsmanager':
                return new client_ec2_1.SecretsManagerClient(config);
            case 'ssm':
                return new client_ec2_1.SSMClient(config);
            default:
                return null;
        }
    }
    getClient(accountId, serviceName, region) {
        const clientKey = `${accountId}-${serviceName}-${region}`;
        const serviceClient = this.clients.get(clientKey);
        return serviceClient?.client;
    }
    getAccount(accountId) {
        return this.accounts.get(accountId);
    }
    getAllAccounts() {
        return Array.from(this.accounts.values());
    }
    removeAccount(accountId) {
        const account = this.accounts.get(accountId);
        if (!account) {
            return false;
        }
        // Remove all clients for this account
        const clientsToRemove = Array.from(this.clients.keys()).filter(key => key.startsWith(`${accountId}-`));
        clientsToRemove.forEach(key => this.clients.delete(key));
        return this.accounts.delete(accountId);
    }
    async scanAccount(accountId, options = {}) {
        const account = this.accounts.get(accountId);
        if (!account) {
            throw new Error(`Account ${accountId} not found`);
        }
        const regions = options.regions || account.regions;
        const services = options.services || this.supportedServices.filter(s => s.enabled).map(s => s.name);
        const inventories = [];
        for (const region of regions) {
            for (const serviceName of services) {
                const service = this.supportedServices.find(s => s.name === serviceName);
                if (!service || !service.enabled)
                    continue;
                // Skip if service doesn't support this region
                if (!service.regions.includes('*') && !service.regions.includes(region)) {
                    continue;
                }
                try {
                    const resources = await this.scanService(accountId, serviceName, region, options.resourceTypes);
                    if (resources.length > 0) {
                        inventories.push({
                            accountId,
                            region,
                            service: serviceName,
                            resourceType: 'mixed',
                            resources,
                            timestamp: new Date(),
                            metadata: {
                                totalResources: resources.length,
                                serviceDisplayName: service.displayName,
                            },
                        });
                    }
                }
                catch (error) {
                    console.error(`Error scanning ${serviceName} in ${region} for account ${accountId}:`, error);
                    // Continue with other services
                }
            }
        }
        return inventories;
    }
    async scanService(accountId, serviceName, region, resourceTypes) {
        const client = this.getClient(accountId, serviceName, region);
        if (!client) {
            return [];
        }
        const resources = [];
        try {
            switch (serviceName) {
                case 'ec2':
                    resources.push(...await this.scanEC2Resources(client, resourceTypes));
                    break;
                case 's3':
                    resources.push(...await this.scanS3Resources(client, resourceTypes));
                    break;
                case 'rds':
                    resources.push(...await this.scanRDSResources(client, resourceTypes));
                    break;
                case 'lambda':
                    resources.push(...await this.scanLambdaResources(client, resourceTypes));
                    break;
                case 'iam':
                    resources.push(...await this.scanIAMResources(client, resourceTypes));
                    break;
                // Add more service scanners as needed
                default:
                    // Generic resource scanning for other services
                    break;
            }
        }
        catch (error) {
            console.error(`Error scanning ${serviceName} resources:`, error);
        }
        return resources;
    }
    async scanEC2Resources(client, resourceTypes) {
        const resources = [];
        const types = resourceTypes || ['instance', 'volume', 'security-group', 'vpc'];
        try {
            if (types.includes('instance')) {
                const { DescribeInstancesCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-ec2')));
                const response = await client.send(new DescribeInstancesCommand({}));
                response.Reservations?.forEach(reservation => {
                    reservation.Instances?.forEach(instance => {
                        resources.push({
                            id: instance.InstanceId,
                            type: 'instance',
                            service: 'ec2',
                            name: instance.Tags?.find(tag => tag.Key === 'Name')?.Value || instance.InstanceId,
                            state: instance.State?.Name,
                            metadata: {
                                instanceType: instance.InstanceType,
                                platform: instance.Platform,
                                vpcId: instance.VpcId,
                                subnetId: instance.SubnetId,
                                securityGroups: instance.SecurityGroups,
                                tags: instance.Tags,
                            },
                            tags: this.convertTagsToObject(instance.Tags),
                        });
                    });
                });
            }
            if (types.includes('volume')) {
                const { DescribeVolumesCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-ec2')));
                const response = await client.send(new DescribeVolumesCommand({}));
                response.Volumes?.forEach(volume => {
                    resources.push({
                        id: volume.VolumeId,
                        type: 'volume',
                        service: 'ec2',
                        name: volume.Tags?.find(tag => tag.Key === 'Name')?.Value || volume.VolumeId,
                        state: volume.State,
                        metadata: {
                            size: volume.Size,
                            volumeType: volume.VolumeType,
                            encrypted: volume.Encrypted,
                            attachments: volume.Attachments,
                            tags: volume.Tags,
                        },
                        tags: this.convertTagsToObject(volume.Tags),
                    });
                });
            }
            // Add more EC2 resource types as needed
        }
        catch (error) {
            console.error('Error scanning EC2 resources:', error);
        }
        return resources;
    }
    async scanS3Resources(client, resourceTypes) {
        const resources = [];
        const types = resourceTypes || ['bucket'];
        try {
            if (types.includes('bucket')) {
                const { ListBucketsCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-s3')));
                const response = await client.send(new ListBucketsCommand({}));
                response.Buckets?.forEach(bucket => {
                    resources.push({
                        id: bucket.Name,
                        type: 'bucket',
                        service: 's3',
                        name: bucket.Name,
                        metadata: {
                            creationDate: bucket.CreationDate,
                        },
                    });
                });
            }
        }
        catch (error) {
            console.error('Error scanning S3 resources:', error);
        }
        return resources;
    }
    async scanRDSResources(client, resourceTypes) {
        const resources = [];
        const types = resourceTypes || ['db-instance'];
        try {
            if (types.includes('db-instance')) {
                const { DescribeDBInstancesCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-rds')));
                const response = await client.send(new DescribeDBInstancesCommand({}));
                response.DBInstances?.forEach(instance => {
                    resources.push({
                        id: instance.DBInstanceIdentifier,
                        type: 'db-instance',
                        service: 'rds',
                        name: instance.DBInstanceIdentifier,
                        state: instance.DBInstanceStatus,
                        metadata: {
                            engine: instance.Engine,
                            engineVersion: instance.EngineVersion,
                            instanceClass: instance.DBInstanceClass,
                            allocatedStorage: instance.AllocatedStorage,
                            multiAZ: instance.MultiAZ,
                            publiclyAccessible: instance.PubliclyAccessible,
                            encrypted: instance.StorageEncrypted,
                        },
                    });
                });
            }
        }
        catch (error) {
            console.error('Error scanning RDS resources:', error);
        }
        return resources;
    }
    async scanLambdaResources(client, resourceTypes) {
        const resources = [];
        const types = resourceTypes || ['function'];
        try {
            if (types.includes('function')) {
                const { ListFunctionsCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-lambda')));
                const response = await client.send(new ListFunctionsCommand({}));
                response.Functions?.forEach(func => {
                    resources.push({
                        id: func.FunctionArn,
                        type: 'function',
                        service: 'lambda',
                        name: func.FunctionName,
                        metadata: {
                            runtime: func.Runtime,
                            handler: func.Handler,
                            codeSize: func.CodeSize,
                            description: func.Description,
                            timeout: func.Timeout,
                            memorySize: func.MemorySize,
                            lastModified: func.LastModified,
                        },
                    });
                });
            }
        }
        catch (error) {
            console.error('Error scanning Lambda resources:', error);
        }
        return resources;
    }
    async scanIAMResources(client, resourceTypes) {
        const resources = [];
        const types = resourceTypes || ['user', 'role', 'policy'];
        try {
            if (types.includes('user')) {
                const { ListUsersCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-iam')));
                const response = await client.send(new ListUsersCommand({}));
                response.Users?.forEach(user => {
                    resources.push({
                        id: user.UserId,
                        type: 'user',
                        service: 'iam',
                        name: user.UserName,
                        metadata: {
                            arn: user.Arn,
                            path: user.Path,
                            createDate: user.CreateDate,
                            passwordLastUsed: user.PasswordLastUsed,
                        },
                    });
                });
            }
            if (types.includes('role')) {
                const { ListRolesCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-iam')));
                const response = await client.send(new ListRolesCommand({}));
                response.Roles?.forEach(role => {
                    resources.push({
                        id: role.RoleId,
                        type: 'role',
                        service: 'iam',
                        name: role.RoleName,
                        metadata: {
                            arn: role.Arn,
                            path: role.Path,
                            createDate: role.CreateDate,
                            assumeRolePolicyDocument: role.AssumeRolePolicyDocument,
                            maxSessionDuration: role.MaxSessionDuration,
                        },
                    });
                });
            }
        }
        catch (error) {
            console.error('Error scanning IAM resources:', error);
        }
        return resources;
    }
    convertTagsToObject(tags) {
        if (!tags)
            return {};
        const tagObject = {};
        tags.forEach(tag => {
            if (tag.Key && tag.Value) {
                tagObject[tag.Key] = tag.Value;
            }
        });
        return tagObject;
    }
    getSupportedServices() {
        return this.supportedServices;
    }
    getSupportedRegions() {
        return this.supportedRegions;
    }
    async getOrganizationInfo(accountId) {
        try {
            const client = this.getClient(accountId, 'organizations', 'us-east-1');
            if (!client)
                return null;
            const { DescribeOrganizationCommand, ListAccountsCommand } = await Promise.resolve().then(() => __importStar(require('@aws-sdk/client-organizations')));
            const orgResponse = await client.send(new DescribeOrganizationCommand({}));
            const accountsResponse = await client.send(new ListAccountsCommand({}));
            return {
                id: orgResponse.Organization?.Id || '',
                masterAccountId: orgResponse.Organization?.MasterAccountId || '',
                accounts: accountsResponse.Accounts?.map(acc => ({
                    id: acc.Id || '',
                    name: acc.Name || '',
                    credentials: this.accounts.get(acc.Id || '')?.credentials || {},
                    regions: this.accounts.get(acc.Id || '')?.regions || ['us-east-1'],
                })) || [],
                organizationalUnits: [],
                policies: [],
            };
        }
        catch (error) {
            console.error('Error getting organization info:', error);
            return null;
        }
    }
    async testConnection(accountId) {
        try {
            const account = this.accounts.get(accountId);
            if (!account)
                return false;
            await this.validateCredentials(account.credentials);
            return true;
        }
        catch (error) {
            return false;
        }
    }
    getConnectionStatus() {
        const status = {};
        for (const accountId of this.accounts.keys()) {
            // In a real implementation, this would check the actual connection status
            status[accountId] = true;
        }
        return status;
    }
}
exports.AWSConnector = AWSConnector;
//# sourceMappingURL=aws-connector.js.map