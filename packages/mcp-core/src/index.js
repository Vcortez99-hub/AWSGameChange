"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MCPAWSAssessmentServer = void 0;
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const resource_manager_js_1 = require("./aws/resource-manager.js");
const engine_js_1 = require("./assessment/engine.js");
const generator_js_1 = require("./reports/generator.js");
const analyzer_js_1 = require("./security/analyzer.js");
const analyzer_js_2 = require("./cost/analyzer.js");
const analyzer_js_3 = require("./performance/analyzer.js");
const logger_js_1 = require("./utils/logger.js");
class MCPAWSAssessmentServer {
    server;
    awsManager;
    assessmentEngine;
    reportGenerator;
    securityAnalyzer;
    costAnalyzer;
    performanceAnalyzer;
    constructor() {
        this.server = new index_js_1.Server({
            name: 'mcp-aws-assessment',
            version: '1.0.0',
        }, {
            capabilities: {
                resources: {},
                tools: {},
            },
        });
        this.awsManager = new resource_manager_js_1.AWSResourceManager();
        this.assessmentEngine = new engine_js_1.AssessmentEngine();
        this.reportGenerator = new generator_js_1.ReportGenerator();
        this.securityAnalyzer = new analyzer_js_1.SecurityAnalyzer();
        this.costAnalyzer = new analyzer_js_2.CostAnalyzer();
        this.performanceAnalyzer = new analyzer_js_3.PerformanceAnalyzer();
        this.setupHandlers();
    }
    setupHandlers() {
        // List available tools
        this.server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: 'scan_aws_account',
                        description: 'Scan AWS account for resources and generate assessment',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                accountId: {
                                    type: 'string',
                                    description: 'AWS Account ID to scan',
                                },
                                regions: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'AWS regions to scan (optional)',
                                },
                                services: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'AWS services to include in scan (optional)',
                                },
                                assessmentType: {
                                    type: 'string',
                                    enum: ['full', 'security', 'cost', 'performance'],
                                    description: 'Type of assessment to perform',
                                    default: 'full',
                                },
                            },
                            required: ['accountId'],
                        },
                    },
                    {
                        name: 'get_assessment_report',
                        description: 'Generate detailed assessment report',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                assessmentId: {
                                    type: 'string',
                                    description: 'Assessment ID to generate report for',
                                },
                                format: {
                                    type: 'string',
                                    enum: ['json', 'pdf', 'html', 'excel'],
                                    description: 'Report format',
                                    default: 'json',
                                },
                                includeRecommendations: {
                                    type: 'boolean',
                                    description: 'Include recommendations in report',
                                    default: true,
                                },
                            },
                            required: ['assessmentId'],
                        },
                    },
                    {
                        name: 'analyze_security',
                        description: 'Perform detailed security analysis',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                accountId: {
                                    type: 'string',
                                    description: 'AWS Account ID to analyze',
                                },
                                complianceFrameworks: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'Compliance frameworks to check (CIS, SOC2, PCI-DSS, etc.)',
                                },
                            },
                            required: ['accountId'],
                        },
                    },
                    {
                        name: 'analyze_costs',
                        description: 'Perform cost optimization analysis',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                accountId: {
                                    type: 'string',
                                    description: 'AWS Account ID to analyze',
                                },
                                timeRange: {
                                    type: 'string',
                                    enum: ['7d', '30d', '90d', '1y'],
                                    description: 'Time range for cost analysis',
                                    default: '30d',
                                },
                            },
                            required: ['accountId'],
                        },
                    },
                    {
                        name: 'analyze_performance',
                        description: 'Perform performance optimization analysis',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                accountId: {
                                    type: 'string',
                                    description: 'AWS Account ID to analyze',
                                },
                                services: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'Services to analyze for performance',
                                },
                            },
                            required: ['accountId'],
                        },
                    },
                    {
                        name: 'multi_account_assessment',
                        description: 'Perform assessment across multiple AWS accounts',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                organizationId: {
                                    type: 'string',
                                    description: 'AWS Organization ID',
                                },
                                accountIds: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'List of AWS Account IDs to assess',
                                },
                                assessmentType: {
                                    type: 'string',
                                    enum: ['full', 'security', 'cost', 'performance'],
                                    description: 'Type of assessment to perform',
                                    default: 'full',
                                },
                            },
                            required: ['accountIds'],
                        },
                    },
                ],
            };
        });
        // Handle tool calls
        this.server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case 'scan_aws_account':
                        return await this.handleScanAWSAccount(args);
                    case 'get_assessment_report':
                        return await this.handleGetAssessmentReport(args);
                    case 'analyze_security':
                        return await this.handleAnalyzeSecurity(args);
                    case 'analyze_costs':
                        return await this.handleAnalyzeCosts(args);
                    case 'analyze_performance':
                        return await this.handleAnalyzePerformance(args);
                    case 'multi_account_assessment':
                        return await this.handleMultiAccountAssessment(args);
                    default:
                        throw new types_js_1.McpError(types_js_1.ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
                }
            }
            catch (error) {
                logger_js_1.logger.error(`Error handling tool call ${name}:`, error);
                throw new types_js_1.McpError(types_js_1.ErrorCode.InternalError, `Failed to execute tool: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        });
        // List available resources
        this.server.setRequestHandler(types_js_1.ListResourcesRequestSchema, async () => {
            return {
                resources: [
                    {
                        uri: 'aws://accounts',
                        mimeType: 'application/json',
                        name: 'AWS Accounts',
                        description: 'List of configured AWS accounts',
                    },
                    {
                        uri: 'aws://assessments',
                        mimeType: 'application/json',
                        name: 'Assessment History',
                        description: 'Historical assessment data',
                    },
                    {
                        uri: 'aws://reports',
                        mimeType: 'application/json',
                        name: 'Generated Reports',
                        description: 'Available assessment reports',
                    },
                ],
            };
        });
        // Handle resource reads
        this.server.setRequestHandler(types_js_1.ReadResourceRequestSchema, async (request) => {
            const { uri } = request.params;
            switch (uri) {
                case 'aws://accounts':
                    return {
                        contents: [
                            {
                                uri,
                                mimeType: 'application/json',
                                text: JSON.stringify(await this.awsManager.listAccounts(), null, 2),
                            },
                        ],
                    };
                case 'aws://assessments':
                    return {
                        contents: [
                            {
                                uri,
                                mimeType: 'application/json',
                                text: JSON.stringify(await this.assessmentEngine.getAssessmentHistory(), null, 2),
                            },
                        ],
                    };
                case 'aws://reports':
                    return {
                        contents: [
                            {
                                uri,
                                mimeType: 'application/json',
                                text: JSON.stringify(await this.reportGenerator.listReports(), null, 2),
                            },
                        ],
                    };
                default:
                    throw new types_js_1.McpError(types_js_1.ErrorCode.InvalidRequest, `Unknown resource: ${uri}`);
            }
        });
    }
    async handleScanAWSAccount(args) {
        const { accountId, regions, services, assessmentType } = args;
        logger_js_1.logger.info(`Starting AWS account scan for ${accountId}`);
        const scanResult = await this.awsManager.scanAccount({
            accountId,
            regions: regions || ['us-east-1'],
            services: services || [],
            assessmentType: assessmentType || 'full',
        });
        const assessment = await this.assessmentEngine.runAssessment(scanResult);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify({
                        assessmentId: assessment.id,
                        status: 'completed',
                        summary: assessment.summary,
                        findings: assessment.findings.length,
                        score: assessment.overallScore,
                        timestamp: assessment.timestamp,
                    }, null, 2),
                },
            ],
        };
    }
    async handleGetAssessmentReport(args) {
        const { assessmentId, format, includeRecommendations } = args;
        const report = await this.reportGenerator.generateReport({
            assessmentId,
            format: format || 'json',
            includeRecommendations: includeRecommendations !== false,
        });
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(report, null, 2),
                },
            ],
        };
    }
    async handleAnalyzeSecurity(args) {
        const { accountId, complianceFrameworks } = args;
        const analysis = await this.securityAnalyzer.analyze({
            accountId,
            complianceFrameworks: complianceFrameworks || ['CIS'],
        });
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(analysis, null, 2),
                },
            ],
        };
    }
    async handleAnalyzeCosts(args) {
        const { accountId, timeRange } = args;
        const analysis = await this.costAnalyzer.analyze({
            accountId,
            timeRange: timeRange || '30d',
        });
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(analysis, null, 2),
                },
            ],
        };
    }
    async handleAnalyzePerformance(args) {
        const { accountId, services } = args;
        const analysis = await this.performanceAnalyzer.analyze({
            accountId,
            services: services || [],
        });
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(analysis, null, 2),
                },
            ],
        };
    }
    async handleMultiAccountAssessment(args) {
        const { organizationId, accountIds, assessmentType } = args;
        const results = await Promise.all(accountIds.map(async (accountId) => {
            const scanResult = await this.awsManager.scanAccount({
                accountId,
                regions: ['us-east-1'],
                services: [],
                assessmentType: assessmentType || 'full',
            });
            return await this.assessmentEngine.runAssessment(scanResult);
        }));
        const consolidatedReport = await this.reportGenerator.generateConsolidatedReport({
            organizationId,
            assessments: results,
        });
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(consolidatedReport, null, 2),
                },
            ],
        };
    }
    async start() {
        const transport = new stdio_js_1.StdioServerTransport();
        await this.server.connect(transport);
        logger_js_1.logger.info('MCP AWS Assessment Server started');
    }
}
exports.MCPAWSAssessmentServer = MCPAWSAssessmentServer;
// Start the server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
    const server = new MCPAWSAssessmentServer();
    server.start().catch((error) => {
        logger_js_1.logger.error('Failed to start server:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=index.js.map