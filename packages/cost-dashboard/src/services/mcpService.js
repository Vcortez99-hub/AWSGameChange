"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mcpService = void 0;
const index_js_1 = require("@modelcontextprotocol/sdk/client/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/client/stdio.js");
const child_process_1 = require("child_process");
class MCPService {
    client = null;
    isConnected = false;
    transport = null;
    async connect() {
        try {
            console.log('Connecting to AWS MCP Server...');
            // Configurar o processo do MCP Server oficial da AWS
            const serverProcess = (0, child_process_1.spawn)('python', [
                '-m',
                'awslabs.aws_api_mcp_server.server'
            ], {
                env: {
                    ...process.env,
                    AWS_REGION: 'us-east-1',
                    AWS_API_MCP_PROFILE_NAME: 'default'
                }
            });
            // Criar transport usando stdio
            this.transport = new stdio_js_1.StdioClientTransport({
                spawn: () => serverProcess
            });
            // Criar cliente MCP
            this.client = new index_js_1.Client({
                name: 'aws-cost-dashboard',
                version: '1.0.0'
            }, {
                capabilities: {
                    tools: {}
                }
            });
            // Conectar ao servidor
            await this.client.connect(this.transport);
            console.log('Connected to AWS MCP Server successfully');
            this.isConnected = true;
            return true;
        }
        catch (error) {
            console.error('Failed to connect to MCP Server:', error);
            this.isConnected = false;
            return false;
        }
    }
    async disconnect() {
        try {
            if (this.client) {
                await this.client.close();
                this.client = null;
            }
            if (this.transport) {
                await this.transport.close();
                this.transport = null;
            }
            this.isConnected = false;
            console.log('Disconnected from AWS MCP Server');
        }
        catch (error) {
            console.error('Error disconnecting from MCP Server:', error);
            this.isConnected = false;
        }
    }
    async initializeAWSConnection(credentials) {
        if (!this.isConnected || !this.client) {
            return { success: false, error: 'MCP Server not connected' };
        }
        try {
            // Usar o MCP Server oficial para configurar credenciais AWS
            const result = await this.client.callTool({
                name: 'aws_configure_credentials',
                arguments: {
                    access_key_id: credentials.accessKeyId,
                    secret_access_key: credentials.secretAccessKey,
                    region: credentials.region,
                    session_token: credentials.sessionToken
                }
            });
            return {
                success: true,
                data: result.content
            };
        }
        catch (error) {
            return {
                success: false,
                error: `Failed to initialize AWS connection: ${error.message}`
            };
        }
    }
    async getCostAndUsage(request) {
        if (!this.isConnected || !this.client) {
            return { success: false, error: 'MCP Server not connected' };
        }
        try {
            // Usar o MCP Server oficial para obter dados de custo via AWS CLI
            const result = await this.client.callTool({
                name: 'aws_cli',
                arguments: {
                    command: 'ce',
                    subcommand: 'get-cost-and-usage',
                    parameters: {
                        'time-period': `Start=${request.startDate},End=${request.endDate}`,
                        'granularity': request.granularity,
                        'metrics': request.metrics.join(','),
                        ...(request.groupBy && {
                            'group-by': request.groupBy.map(g => `Type=${g.type},Key=${g.key}`).join(' ')
                        })
                    }
                }
            });
            return {
                success: true,
                data: result.content
            };
        }
        catch (error) {
            return {
                success: false,
                error: `Failed to get cost and usage: ${error.message}`
            };
        }
    }
    async getReservationRecommendations(service) {
        if (!this.isConnected) {
            return { success: false, error: 'MCP Server not connected' };
        }
        try {
            // Simular recomendações de reserva
            const mockData = {
                Recommendations: [
                    {
                        RecommendationDetails: {
                            InstanceDetails: {
                                EC2InstanceDetails: {
                                    InstanceType: 't3.medium',
                                    Region: 'us-east-1',
                                    AvailabilityZone: 'us-east-1a'
                                }
                            },
                            RecommendedNumberOfInstancesToPurchase: '2',
                            EstimatedMonthlySavingsAmount: '45.67',
                            EstimatedMonthlySavingsPercentage: '15.2'
                        }
                    }
                ]
            };
            return {
                success: true,
                data: mockData
            };
        }
        catch (error) {
            return {
                success: false,
                error: `Failed to get reservation recommendations: ${error.message}`
            };
        }
    }
    async getRightsizingRecommendations() {
        if (!this.isConnected) {
            return { success: false, error: 'MCP Server not connected' };
        }
        try {
            // Simular recomendações de rightsizing
            const mockData = {
                RightsizingRecommendations: [
                    {
                        AccountId: '123456789012',
                        CurrentInstance: {
                            ResourceId: 'i-1234567890abcdef0',
                            InstanceName: 'WebServer-01',
                            InstanceType: 't3.large',
                            MonthlyCost: '89.50'
                        },
                        RightsizingType: 'Terminate',
                        RecommendedInstance: null,
                        EstimatedMonthlySavings: '89.50'
                    },
                    {
                        AccountId: '123456789012',
                        CurrentInstance: {
                            ResourceId: 'i-0987654321fedcba0',
                            InstanceName: 'AppServer-01',
                            InstanceType: 't3.xlarge',
                            MonthlyCost: '156.80'
                        },
                        RightsizingType: 'Modify',
                        RecommendedInstance: {
                            InstanceType: 't3.large',
                            EstimatedMonthlyCost: '78.40'
                        },
                        EstimatedMonthlySavings: '78.40'
                    }
                ]
            };
            return {
                success: true,
                data: mockData
            };
        }
        catch (error) {
            return {
                success: false,
                error: `Failed to get rightsizing recommendations: ${error.message}`
            };
        }
    }
    async getResourceInventory() {
        if (!this.isConnected) {
            return { success: false, error: 'MCP Server not connected' };
        }
        try {
            // Simular inventário de recursos
            const mockData = {
                EC2: {
                    instances: [
                        {
                            InstanceId: 'i-1234567890abcdef0',
                            InstanceType: 't3.medium',
                            State: 'running',
                            LaunchTime: '2024-01-15T10:30:00Z',
                            Tags: [
                                { Key: 'Name', Value: 'WebServer-01' },
                                { Key: 'Environment', Value: 'Production' }
                            ]
                        }
                    ],
                    volumes: [
                        {
                            VolumeId: 'vol-1234567890abcdef0',
                            Size: 20,
                            VolumeType: 'gp3',
                            State: 'in-use'
                        }
                    ]
                },
                RDS: {
                    instances: [
                        {
                            DBInstanceIdentifier: 'prod-database',
                            DBInstanceClass: 'db.t3.micro',
                            Engine: 'mysql',
                            DBInstanceStatus: 'available'
                        }
                    ]
                },
                S3: {
                    buckets: [
                        {
                            Name: 'my-app-storage',
                            CreationDate: '2024-01-01T00:00:00Z',
                            Region: 'us-east-1'
                        }
                    ]
                },
                Lambda: {
                    functions: [
                        {
                            FunctionName: 'data-processor',
                            Runtime: 'nodejs18.x',
                            CodeSize: 1024,
                            LastModified: '2024-01-20T15:45:00Z'
                        }
                    ]
                }
            };
            return {
                success: true,
                data: mockData
            };
        }
        catch (error) {
            return {
                success: false,
                error: `Failed to get resource inventory: ${error.message}`
            };
        }
    }
    async getUsageMetrics(resourceType, resourceId, startTime, endTime) {
        if (!this.isConnected) {
            return { success: false, error: 'MCP Server not connected' };
        }
        try {
            // Simular métricas de uso
            const mockData = {
                MetricDataResults: [
                    {
                        Id: 'cpu_utilization',
                        Label: 'CPUUtilization',
                        Timestamps: [
                            '2024-01-20T00:00:00Z',
                            '2024-01-20T01:00:00Z',
                            '2024-01-20T02:00:00Z'
                        ],
                        Values: [45.2, 52.8, 38.9]
                    }
                ]
            };
            return {
                success: true,
                data: mockData
            };
        }
        catch (error) {
            return {
                success: false,
                error: `Failed to get usage metrics: ${error.message}`
            };
        }
    }
    isConnectionActive() {
        return this.isConnected;
    }
}
// Singleton instance
exports.mcpService = new MCPService();
exports.default = exports.mcpService;
//# sourceMappingURL=mcpService.js.map