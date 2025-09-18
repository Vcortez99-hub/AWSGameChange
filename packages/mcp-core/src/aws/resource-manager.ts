import {
  EC2Client,
  DescribeInstancesCommand,
  DescribeVpcsCommand,
  DescribeSecurityGroupsCommand,
  DescribeSubnetsCommand,
  DescribeVolumesCommand,
  DescribeSnapshotsCommand,
} from '@aws-sdk/client-ec2';
import {
  S3Client,
  ListBucketsCommand,
  GetBucketLocationCommand,
  GetBucketEncryptionCommand,
  GetBucketVersioningCommand,
  GetBucketPolicyCommand,
  GetBucketAclCommand,
} from '@aws-sdk/client-s3';
import {
  RDSClient,
  DescribeDBInstancesCommand,
  DescribeDBClustersCommand,
  DescribeDBSnapshotsCommand,
} from '@aws-sdk/client-rds';
import {
  LambdaClient,
  ListFunctionsCommand,
  GetFunctionCommand,
} from '@aws-sdk/client-lambda';
import {
  IAMClient,
  ListUsersCommand,
  ListRolesCommand,
  ListPoliciesCommand,
  GetAccountSummaryCommand,
} from '@aws-sdk/client-iam';
import {
  CloudFormationClient,
  ListStacksCommand,
  DescribeStacksCommand,
} from '@aws-sdk/client-cloudformation';
import {
  STSClient,
  GetCallerIdentityCommand,
  AssumeRoleCommand,
} from '@aws-sdk/client-sts';
import { logger, logAWSOperation } from '../utils/logger.js';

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

export class AWSResourceManager {
  private clients: Map<string, any> = new Map();
  private credentials: any;

  constructor() {
    this.initializeClients();
  }

  private initializeClients(): void {
    // Initialize AWS clients for different services
    const regions = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1'];
    
    regions.forEach(region => {
      this.clients.set(`ec2-${region}`, new EC2Client({ region }));
      this.clients.set(`s3-${region}`, new S3Client({ region }));
      this.clients.set(`rds-${region}`, new RDSClient({ region }));
      this.clients.set(`lambda-${region}`, new LambdaClient({ region }));
      this.clients.set(`iam-${region}`, new IAMClient({ region }));
      this.clients.set(`cloudformation-${region}`, new CloudFormationClient({ region }));
      this.clients.set(`sts-${region}`, new STSClient({ region }));
    });
  }

  async scanAccount(options: ScanOptions): Promise<ScanResult> {
    const scanId = `scan-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date();
    
    logAWSOperation('account_scan_start', options.accountId, undefined, { scanId, options });

    try {
      // Verify account access
      await this.verifyAccountAccess(options.accountId);

      const resources: AWSResource[] = [];
      const regions = options.regions.length > 0 ? options.regions : ['us-east-1'];

      // Scan resources in parallel across regions
      const scanPromises = regions.map(region => this.scanRegion(region, options));
      const regionResults = await Promise.all(scanPromises);

      // Flatten results
      regionResults.forEach(regionResources => {
        resources.push(...regionResources);
      });

      // Generate summary
      const summary = this.generateSummary(resources);

      const result: ScanResult = {
        accountId: options.accountId,
        scanId,
        timestamp,
        regions,
        resources,
        summary,
      };

      logAWSOperation('account_scan_complete', options.accountId, undefined, {
        scanId,
        resourceCount: resources.length,
        duration: Date.now() - timestamp.getTime(),
      });

      return result;
    } catch (error) {
      logger.error(`Failed to scan account ${options.accountId}:`, error);
      throw error;
    }
  }

  private async verifyAccountAccess(accountId: string): Promise<void> {
    try {
      const stsClient = this.clients.get('sts-us-east-1');
      const command = new GetCallerIdentityCommand({});
      const response = await stsClient.send(command);
      
      if (response.Account !== accountId) {
        throw new Error(`Account ID mismatch. Expected: ${accountId}, Got: ${response.Account}`);
      }
    } catch (error) {
      throw new Error(`Failed to verify account access: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async scanRegion(region: string, options: ScanOptions): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];

    try {
      // Scan EC2 resources
      if (this.shouldScanService('ec2', options.services)) {
        const ec2Resources = await this.scanEC2Resources(region);
        resources.push(...ec2Resources);
      }

      // Scan S3 resources (global service, scan only from us-east-1)
      if (region === 'us-east-1' && this.shouldScanService('s3', options.services)) {
        const s3Resources = await this.scanS3Resources();
        resources.push(...s3Resources);
      }

      // Scan RDS resources
      if (this.shouldScanService('rds', options.services)) {
        const rdsResources = await this.scanRDSResources(region);
        resources.push(...rdsResources);
      }

      // Scan Lambda resources
      if (this.shouldScanService('lambda', options.services)) {
        const lambdaResources = await this.scanLambdaResources(region);
        resources.push(...lambdaResources);
      }

      // Scan IAM resources (global service, scan only from us-east-1)
      if (region === 'us-east-1' && this.shouldScanService('iam', options.services)) {
        const iamResources = await this.scanIAMResources();
        resources.push(...iamResources);
      }

      // Scan CloudFormation resources
      if (this.shouldScanService('cloudformation', options.services)) {
        const cfnResources = await this.scanCloudFormationResources(region);
        resources.push(...cfnResources);
      }

    } catch (error) {
      logger.error(`Failed to scan region ${region}:`, error);
    }

    return resources;
  }

  private shouldScanService(service: string, requestedServices: string[]): boolean {
    return requestedServices.length === 0 || requestedServices.includes(service);
  }

  private async scanEC2Resources(region: string): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const ec2Client = this.clients.get(`ec2-${region}`);

    try {
      // Scan EC2 instances
      const instancesCommand = new DescribeInstancesCommand({});
      const instancesResponse = await ec2Client.send(instancesCommand);
      
      instancesResponse.Reservations?.forEach(reservation => {
        reservation.Instances?.forEach(instance => {
          resources.push({
            id: instance.InstanceId!,
            type: 'instance',
            region,
            service: 'ec2',
            name: instance.Tags?.find(tag => tag.Key === 'Name')?.Value,
            tags: this.convertTags(instance.Tags),
            metadata: {
              instanceType: instance.InstanceType,
              state: instance.State?.Name,
              vpcId: instance.VpcId,
              subnetId: instance.SubnetId,
              securityGroups: instance.SecurityGroups,
              publicIpAddress: instance.PublicIpAddress,
              privateIpAddress: instance.PrivateIpAddress,
            },
            createdAt: instance.LaunchTime,
          });
        });
      });

      // Scan VPCs
      const vpcsCommand = new DescribeVpcsCommand({});
      const vpcsResponse = await ec2Client.send(vpcsCommand);
      
      vpcsResponse.Vpcs?.forEach(vpc => {
        resources.push({
          id: vpc.VpcId!,
          type: 'vpc',
          region,
          service: 'ec2',
          name: vpc.Tags?.find(tag => tag.Key === 'Name')?.Value,
          tags: this.convertTags(vpc.Tags),
          metadata: {
            cidrBlock: vpc.CidrBlock,
            state: vpc.State,
            isDefault: vpc.IsDefault,
          },
        });
      });

      // Scan Security Groups
      const sgCommand = new DescribeSecurityGroupsCommand({});
      const sgResponse = await ec2Client.send(sgCommand);
      
      sgResponse.SecurityGroups?.forEach(sg => {
        resources.push({
          id: sg.GroupId!,
          type: 'security-group',
          region,
          service: 'ec2',
          name: sg.GroupName,
          tags: this.convertTags(sg.Tags),
          metadata: {
            description: sg.Description,
            vpcId: sg.VpcId,
            ingressRules: sg.IpPermissions,
            egressRules: sg.IpPermissionsEgress,
          },
        });
      });

    } catch (error) {
      logger.error(`Failed to scan EC2 resources in ${region}:`, error);
    }

    return resources;
  }

  private async scanS3Resources(): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const s3Client = this.clients.get('s3-us-east-1');

    try {
      const bucketsCommand = new ListBucketsCommand({});
      const bucketsResponse = await s3Client.send(bucketsCommand);

      if (bucketsResponse.Buckets) {
        for (const bucket of bucketsResponse.Buckets) {
          try {
            // Get bucket location
            const locationCommand = new GetBucketLocationCommand({ Bucket: bucket.Name });
            const locationResponse = await s3Client.send(locationCommand);
            const region = locationResponse.LocationConstraint || 'us-east-1';

            // Get bucket encryption
            let encryption = null;
            try {
              const encryptionCommand = new GetBucketEncryptionCommand({ Bucket: bucket.Name });
              const encryptionResponse = await s3Client.send(encryptionCommand);
              encryption = encryptionResponse.ServerSideEncryptionConfiguration;
            } catch (e) {
              // Encryption not configured
            }

            // Get bucket versioning
            let versioning = null;
            try {
              const versioningCommand = new GetBucketVersioningCommand({ Bucket: bucket.Name });
              const versioningResponse = await s3Client.send(versioningCommand);
              versioning = versioningResponse.Status;
            } catch (e) {
              // Versioning not configured
            }

            resources.push({
              id: bucket.Name!,
              type: 'bucket',
              region,
              service: 's3',
              name: bucket.Name,
              metadata: {
                encryption,
                versioning,
              },
              createdAt: bucket.CreationDate,
            });
          } catch (error) {
            logger.error(`Failed to get details for bucket ${bucket.Name}:`, error);
          }
        }
      }
    } catch (error) {
      logger.error('Failed to scan S3 resources:', error);
    }

    return resources;
  }

  private async scanRDSResources(region: string): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const rdsClient = this.clients.get(`rds-${region}`);

    try {
      // Scan RDS instances
      const instancesCommand = new DescribeDBInstancesCommand({});
      const instancesResponse = await rdsClient.send(instancesCommand);

      instancesResponse.DBInstances?.forEach(instance => {
        resources.push({
          id: instance.DBInstanceIdentifier!,
          type: 'db-instance',
          region,
          service: 'rds',
          name: instance.DBInstanceIdentifier,
          tags: this.convertTags(instance.TagList),
          metadata: {
            engine: instance.Engine,
            engineVersion: instance.EngineVersion,
            instanceClass: instance.DBInstanceClass,
            allocatedStorage: instance.AllocatedStorage,
            storageType: instance.StorageType,
            multiAZ: instance.MultiAZ,
            publiclyAccessible: instance.PubliclyAccessible,
            storageEncrypted: instance.StorageEncrypted,
            status: instance.DBInstanceStatus,
          },
          createdAt: instance.InstanceCreateTime,
        });
      });

      // Scan RDS clusters
      const clustersCommand = new DescribeDBClustersCommand({});
      const clustersResponse = await rdsClient.send(clustersCommand);

      clustersResponse.DBClusters?.forEach(cluster => {
        resources.push({
          id: cluster.DBClusterIdentifier!,
          type: 'db-cluster',
          region,
          service: 'rds',
          name: cluster.DBClusterIdentifier,
          tags: this.convertTags(cluster.TagList),
          metadata: {
            engine: cluster.Engine,
            engineVersion: cluster.EngineVersion,
            status: cluster.Status,
            multiAZ: cluster.MultiAZ,
            storageEncrypted: cluster.StorageEncrypted,
            members: cluster.DBClusterMembers,
          },
          createdAt: cluster.ClusterCreateTime,
        });
      });

    } catch (error) {
      logger.error(`Failed to scan RDS resources in ${region}:`, error);
    }

    return resources;
  }

  private async scanLambdaResources(region: string): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const lambdaClient = this.clients.get(`lambda-${region}`);

    try {
      const functionsCommand = new ListFunctionsCommand({});
      const functionsResponse = await lambdaClient.send(functionsCommand);

      if (functionsResponse.Functions) {
        for (const func of functionsResponse.Functions) {
          try {
            // Get function details
            const functionCommand = new GetFunctionCommand({ FunctionName: func.FunctionName });
            const functionResponse = await lambdaClient.send(functionCommand);

            resources.push({
              id: func.FunctionArn!,
              type: 'function',
              region,
              service: 'lambda',
              name: func.FunctionName,
              tags: functionResponse.Tags,
              metadata: {
                runtime: func.Runtime,
                handler: func.Handler,
                codeSize: func.CodeSize,
                timeout: func.Timeout,
                memorySize: func.MemorySize,
                environment: func.Environment,
                role: func.Role,
                layers: func.Layers,
              },
              lastModified: new Date(func.LastModified!),
            });
          } catch (error) {
            logger.error(`Failed to get details for function ${func.FunctionName}:`, error);
          }
        }
      }
    } catch (error) {
      logger.error(`Failed to scan Lambda resources in ${region}:`, error);
    }

    return resources;
  }

  private async scanIAMResources(): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const iamClient = this.clients.get('iam-us-east-1');

    try {
      // Scan IAM users
      const usersCommand = new ListUsersCommand({});
      const usersResponse = await iamClient.send(usersCommand);

      usersResponse.Users?.forEach(user => {
        resources.push({
          id: user.UserId!,
          type: 'user',
          region: 'global',
          service: 'iam',
          name: user.UserName,
          tags: this.convertTags(user.Tags),
          metadata: {
            path: user.Path,
            arn: user.Arn,
            passwordLastUsed: user.PasswordLastUsed,
          },
          createdAt: user.CreateDate,
        });
      });

      // Scan IAM roles
      const rolesCommand = new ListRolesCommand({});
      const rolesResponse = await iamClient.send(rolesCommand);

      rolesResponse.Roles?.forEach(role => {
        resources.push({
          id: role.RoleId!,
          type: 'role',
          region: 'global',
          service: 'iam',
          name: role.RoleName,
          tags: this.convertTags(role.Tags),
          metadata: {
            path: role.Path,
            arn: role.Arn,
            assumeRolePolicyDocument: role.AssumeRolePolicyDocument,
            maxSessionDuration: role.MaxSessionDuration,
          },
          createdAt: role.CreateDate,
        });
      });

    } catch (error) {
      logger.error('Failed to scan IAM resources:', error);
    }

    return resources;
  }

  private async scanCloudFormationResources(region: string): Promise<AWSResource[]> {
    const resources: AWSResource[] = [];
    const cfnClient = this.clients.get(`cloudformation-${region}`);

    try {
      const stacksCommand = new ListStacksCommand({
        StackStatusFilter: [
          'CREATE_COMPLETE',
          'UPDATE_COMPLETE',
          'UPDATE_ROLLBACK_COMPLETE',
        ],
      });
      const stacksResponse = await cfnClient.send(stacksCommand);

      stacksResponse.StackSummaries?.forEach(stack => {
        resources.push({
          id: stack.StackId!,
          type: 'stack',
          region,
          service: 'cloudformation',
          name: stack.StackName,
          metadata: {
            status: stack.StackStatus,
            templateDescription: stack.TemplateDescription,
            driftInformation: stack.DriftInformation,
          },
          createdAt: stack.CreationTime,
          lastModified: stack.LastUpdatedTime,
        });
      });

    } catch (error) {
      logger.error(`Failed to scan CloudFormation resources in ${region}:`, error);
    }

    return resources;
  }

  private convertTags(tags?: any[]): Record<string, string> {
    if (!tags) return {};
    
    const tagMap: Record<string, string> = {};
    tags.forEach(tag => {
      if (tag.Key && tag.Value) {
        tagMap[tag.Key] = tag.Value;
      }
    });
    return tagMap;
  }

  private generateSummary(resources: AWSResource[]) {
    const resourcesByService: Record<string, number> = {};
    const resourcesByRegion: Record<string, number> = {};

    resources.forEach(resource => {
      resourcesByService[resource.service] = (resourcesByService[resource.service] || 0) + 1;
      resourcesByRegion[resource.region] = (resourcesByRegion[resource.region] || 0) + 1;
    });

    return {
      totalResources: resources.length,
      resourcesByService,
      resourcesByRegion,
    };
  }

  async listAccounts(): Promise<any[]> {
    // This would typically integrate with AWS Organizations
    // For now, return a mock response
    return [
      {
        id: '123456789012',
        name: 'Production Account',
        status: 'ACTIVE',
        email: 'aws-prod@company.com',
      },
      {
        id: '123456789013',
        name: 'Development Account',
        status: 'ACTIVE',
        email: 'aws-dev@company.com',
      },
    ];
  }
}