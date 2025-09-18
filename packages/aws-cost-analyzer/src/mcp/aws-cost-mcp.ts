import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import {
  CostExplorerClient,
  GetCostAndUsageCommand,
  GetUsageReportCommand,
  GetReservationCoverageCommand,
  GetReservationPurchaseRecommendationCommand,
  GetReservationUtilizationCommand,
  GetSavingsPlansUtilizationCommand,
  GetSavingsPlansUtilizationDetailsCommand,
  GetCostCategoriesCommand,
  GetDimensionValuesCommand,
  GetRightsizingRecommendationCommand,
} from '@aws-sdk/client-cost-explorer';
import { CloudWatchClient, GetMetricStatisticsCommand } from '@aws-sdk/client-cloudwatch';
import { EC2Client, DescribeInstancesCommand, DescribeVolumesCommand } from '@aws-sdk/client-ec2';
import { RDSClient, DescribeDBInstancesCommand } from '@aws-sdk/client-rds';
import { S3Client, ListBucketsCommand, GetBucketLocationCommand } from '@aws-sdk/client-s3';
import { LambdaClient, ListFunctionsCommand, GetFunctionCommand } from '@aws-sdk/client-lambda';
import { OrganizationsClient, ListAccountsCommand } from '@aws-sdk/client-organizations';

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

class AWSCostMCP {
  private costExplorer: CostExplorerClient;
  private cloudWatch: CloudWatchClient;
  private ec2: EC2Client;
  private rds: RDSClient;
  private s3: S3Client;
  private lambda: LambdaClient;
  private organizations: OrganizationsClient;

  constructor(credentials: AWSCredentials) {
    const config = {
      region: credentials.region,
      credentials: {
        accessKeyId: credentials.accessKeyId,
        secretAccessKey: credentials.secretAccessKey,
        sessionToken: credentials.sessionToken,
      },
    };

    this.costExplorer = new CostExplorerClient(config);
    this.cloudWatch = new CloudWatchClient(config);
    this.ec2 = new EC2Client(config);
    this.rds = new RDSClient(config);
    this.s3 = new S3Client(config);
    this.lambda = new LambdaClient(config);
    this.organizations = new OrganizationsClient(config);
  }

  async getCostAndUsage(request: CostAnalysisRequest) {
    try {
      const command = new GetCostAndUsageCommand({
        TimePeriod: {
          Start: request.startDate,
          End: request.endDate,
        },
        Granularity: request.granularity,
        Metrics: request.metrics,
        GroupBy: request.groupBy,
      });

      const response = await this.costExplorer.send(command);
      return response;
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to get cost and usage: ${error.message}`
      );
    }
  }

  async getReservationRecommendations(service: string) {
    try {
      const command = new GetReservationPurchaseRecommendationCommand({
        Service: service,
        LookbackPeriodInDays: 'SIXTY_DAYS',
        TermInYears: 'ONE_YEAR',
        PaymentOption: 'PARTIAL_UPFRONT',
      });

      const response = await this.costExplorer.send(command);
      return response;
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to get reservation recommendations: ${error.message}`
      );
    }
  }

  async getRightsizingRecommendations() {
    try {
      const command = new GetRightsizingRecommendationCommand({
        Service: 'AmazonEC2',
        Configuration: {
          BenefitsConsidered: true,
          RecommendationTarget: 'SAME_INSTANCE_FAMILY',
        },
      });

      const response = await this.costExplorer.send(command);
      return response;
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to get rightsizing recommendations: ${error.message}`
      );
    }
  }

  async getResourceInventory() {
    try {
      const [ec2Instances, rdsInstances, s3Buckets, lambdaFunctions] = await Promise.all([
        this.getEC2Instances(),
        this.getRDSInstances(),
        this.getS3Buckets(),
        this.getLambdaFunctions(),
      ]);

      return {
        ec2: ec2Instances,
        rds: rdsInstances,
        s3: s3Buckets,
        lambda: lambdaFunctions,
      };
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to get resource inventory: ${error.message}`
      );
    }
  }

  private async getEC2Instances() {
    const command = new DescribeInstancesCommand({});
    const response = await this.ec2.send(command);
    
    const instances = [];
    for (const reservation of response.Reservations || []) {
      for (const instance of reservation.Instances || []) {
        instances.push({
          instanceId: instance.InstanceId,
          instanceType: instance.InstanceType,
          state: instance.State?.Name,
          launchTime: instance.LaunchTime,
          platform: instance.Platform,
          tags: instance.Tags,
        });
      }
    }
    return instances;
  }

  private async getRDSInstances() {
    const command = new DescribeDBInstancesCommand({});
    const response = await this.rds.send(command);
    
    return response.DBInstances?.map(instance => ({
      dbInstanceIdentifier: instance.DBInstanceIdentifier,
      dbInstanceClass: instance.DBInstanceClass,
      engine: instance.Engine,
      dbInstanceStatus: instance.DBInstanceStatus,
      allocatedStorage: instance.AllocatedStorage,
      multiAZ: instance.MultiAZ,
    })) || [];
  }

  private async getS3Buckets() {
    const command = new ListBucketsCommand({});
    const response = await this.s3.send(command);
    
    return response.Buckets?.map(bucket => ({
      name: bucket.Name,
      creationDate: bucket.CreationDate,
    })) || [];
  }

  private async getLambdaFunctions() {
    const command = new ListFunctionsCommand({});
    const response = await this.lambda.send(command);
    
    return response.Functions?.map(func => ({
      functionName: func.FunctionName,
      runtime: func.Runtime,
      memorySize: func.MemorySize,
      timeout: func.Timeout,
      lastModified: func.LastModified,
    })) || [];
  }

  async getUsageMetrics(resourceType: string, resourceId: string, startTime: Date, endTime: Date) {
    try {
      const metricConfigs = {
        'EC2': {
          namespace: 'AWS/EC2',
          metricName: 'CPUUtilization',
          dimensions: [{ Name: 'InstanceId', Value: resourceId }],
        },
        'RDS': {
          namespace: 'AWS/RDS',
          metricName: 'CPUUtilization',
          dimensions: [{ Name: 'DBInstanceIdentifier', Value: resourceId }],
        },
        'Lambda': {
          namespace: 'AWS/Lambda',
          metricName: 'Invocations',
          dimensions: [{ Name: 'FunctionName', Value: resourceId }],
        },
      };

      const config = metricConfigs[resourceType];
      if (!config) {
        throw new Error(`Unsupported resource type: ${resourceType}`);
      }

      const command = new GetMetricStatisticsCommand({
        Namespace: config.namespace,
        MetricName: config.metricName,
        Dimensions: config.dimensions,
        StartTime: startTime,
        EndTime: endTime,
        Period: 3600, // 1 hour
        Statistics: ['Average', 'Maximum'],
      });

      const response = await this.cloudWatch.send(command);
      return response.Datapoints;
    } catch (error) {
      throw new McpError(
        ErrorCode.InternalError,
        `Failed to get usage metrics: ${error.message}`
      );
    }
  }
}

const server = new Server(
  {
    name: 'aws-cost-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

let mcpInstance: AWSCostMCP | null = null;

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'initialize_aws_connection',
        description: 'Initialize AWS connection with credentials',
        inputSchema: {
          type: 'object',
          properties: {
            accessKeyId: { type: 'string' },
            secretAccessKey: { type: 'string' },
            region: { type: 'string' },
            sessionToken: { type: 'string' },
          },
          required: ['accessKeyId', 'secretAccessKey', 'region'],
        },
      },
      {
        name: 'get_cost_and_usage',
        description: 'Get AWS cost and usage data',
        inputSchema: {
          type: 'object',
          properties: {
            startDate: { type: 'string' },
            endDate: { type: 'string' },
            granularity: { type: 'string', enum: ['DAILY', 'MONTHLY'] },
            metrics: { type: 'array', items: { type: 'string' } },
            groupBy: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string', enum: ['DIMENSION', 'TAG'] },
                  key: { type: 'string' },
                },
              },
            },
          },
          required: ['startDate', 'endDate', 'granularity', 'metrics'],
        },
      },
      {
        name: 'get_reservation_recommendations',
        description: 'Get AWS reservation purchase recommendations',
        inputSchema: {
          type: 'object',
          properties: {
            service: { type: 'string' },
          },
          required: ['service'],
        },
      },
      {
        name: 'get_rightsizing_recommendations',
        description: 'Get AWS rightsizing recommendations',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'get_resource_inventory',
        description: 'Get complete AWS resource inventory',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'get_usage_metrics',
        description: 'Get CloudWatch usage metrics for resources',
        inputSchema: {
          type: 'object',
          properties: {
            resourceType: { type: 'string', enum: ['EC2', 'RDS', 'Lambda'] },
            resourceId: { type: 'string' },
            startTime: { type: 'string' },
            endTime: { type: 'string' },
          },
          required: ['resourceType', 'resourceId', 'startTime', 'endTime'],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'initialize_aws_connection':
        mcpInstance = new AWSCostMCP(args as AWSCredentials);
        return {
          content: [
            {
              type: 'text',
              text: 'AWS connection initialized successfully',
            },
          ],
        };

      case 'get_cost_and_usage':
        if (!mcpInstance) {
          throw new McpError(ErrorCode.InvalidRequest, 'AWS connection not initialized');
        }
        const costData = await mcpInstance.getCostAndUsage(args as CostAnalysisRequest);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(costData, null, 2),
            },
          ],
        };

      case 'get_reservation_recommendations':
        if (!mcpInstance) {
          throw new McpError(ErrorCode.InvalidRequest, 'AWS connection not initialized');
        }
        const reservationRecs = await mcpInstance.getReservationRecommendations(args.service);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(reservationRecs, null, 2),
            },
          ],
        };

      case 'get_rightsizing_recommendations':
        if (!mcpInstance) {
          throw new McpError(ErrorCode.InvalidRequest, 'AWS connection not initialized');
        }
        const rightsizingRecs = await mcpInstance.getRightsizingRecommendations();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(rightsizingRecs, null, 2),
            },
          ],
        };

      case 'get_resource_inventory':
        if (!mcpInstance) {
          throw new McpError(ErrorCode.InvalidRequest, 'AWS connection not initialized');
        }
        const inventory = await mcpInstance.getResourceInventory();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(inventory, null, 2),
            },
          ],
        };

      case 'get_usage_metrics':
        if (!mcpInstance) {
          throw new McpError(ErrorCode.InvalidRequest, 'AWS connection not initialized');
        }
        const metrics = await mcpInstance.getUsageMetrics(
          args.resourceType,
          args.resourceId,
          new Date(args.startTime),
          new Date(args.endTime)
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(metrics, null, 2),
            },
          ],
        };

      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
    }
  } catch (error) {
    if (error instanceof McpError) {
      throw error;
    }
    throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${error.message}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('AWS Cost MCP server running on stdio');
}

if (require.main === module) {
  main().catch(console.error);
}

export { AWSCostMCP, server };