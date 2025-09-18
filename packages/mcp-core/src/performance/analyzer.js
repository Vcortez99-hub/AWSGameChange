"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceAnalyzer = void 0;
const logger_js_1 = require("../utils/logger.js");
class PerformanceAnalyzer {
    rules = [];
    metricsCache = new Map();
    constructor() {
        this.initializeRules();
    }
    initializeRules() {
        // EC2 Performance Rules
        this.rules.push({
            id: 'ec2-high-cpu-utilization',
            name: 'High CPU Utilization',
            description: 'EC2 instance consistently showing high CPU utilization',
            category: 'compute-performance',
            resourceTypes: ['instance'],
            evaluate: (resource) => {
                if (resource.type === 'instance' && resource.metadata.state === 'running') {
                    const metrics = this.getResourceMetrics(resource.id);
                    if (metrics && metrics.cpu.average > 80) {
                        return {
                            id: `${resource.id}-high-cpu`,
                            severity: metrics.cpu.average > 95 ? 'critical' : 'high',
                            title: 'High CPU Utilization',
                            description: `EC2 instance ${resource.id} has high CPU utilization (${metrics.cpu.average.toFixed(1)}% average)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Application performance degradation, potential service interruption',
                            remediation: 'Scale up instance type, optimize application code, or implement auto-scaling',
                            references: [
                                'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-instances-status-check.html',
                                'https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html',
                            ],
                            tags: ['high-cpu', 'performance', 'scaling'],
                            metadata: {
                                cpuMetrics: metrics.cpu,
                                instanceType: resource.metadata.instanceType,
                                recommendedAction: metrics.cpu.average > 95 ? 'immediate-scaling' : 'monitoring',
                            },
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'ec2-memory-pressure',
            name: 'Memory Pressure',
            description: 'EC2 instance experiencing memory pressure',
            category: 'compute-performance',
            resourceTypes: ['instance'],
            evaluate: (resource) => {
                if (resource.type === 'instance' && resource.metadata.state === 'running') {
                    const metrics = this.getResourceMetrics(resource.id);
                    if (metrics && metrics.memory.average > 85) {
                        return {
                            id: `${resource.id}-memory-pressure`,
                            severity: metrics.memory.average > 95 ? 'critical' : 'high',
                            title: 'Memory Pressure',
                            description: `EC2 instance ${resource.id} has high memory utilization (${metrics.memory.average.toFixed(1)}% average)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Application slowdown, potential out-of-memory errors, swapping',
                            remediation: 'Upgrade to memory-optimized instance type or optimize application memory usage',
                            references: [
                                'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/memory-optimized-instances.html',
                            ],
                            tags: ['memory-pressure', 'performance', 'optimization'],
                            metadata: {
                                memoryMetrics: metrics.memory,
                                instanceType: resource.metadata.instanceType,
                                recommendedInstanceFamily: 'r5',
                            },
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'ec2-network-bottleneck',
            name: 'Network Bottleneck',
            description: 'EC2 instance experiencing network performance issues',
            category: 'network-performance',
            resourceTypes: ['instance'],
            evaluate: (resource) => {
                if (resource.type === 'instance' && resource.metadata.state === 'running') {
                    const metrics = this.getResourceMetrics(resource.id);
                    const instanceType = resource.metadata.instanceType;
                    if (metrics && instanceType) {
                        // Get network performance baseline for instance type
                        const networkBaseline = this.getNetworkBaseline(instanceType);
                        const totalTraffic = metrics.network.inbound + metrics.network.outbound;
                        if (totalTraffic > networkBaseline * 0.8) {
                            return {
                                id: `${resource.id}-network-bottleneck`,
                                severity: totalTraffic > networkBaseline * 0.95 ? 'high' : 'medium',
                                title: 'Network Bottleneck',
                                description: `EC2 instance ${resource.id} is approaching network performance limits`,
                                resource: {
                                    id: resource.id,
                                    type: resource.type,
                                    service: resource.service,
                                    region: resource.region,
                                },
                                impact: 'Network latency increase, potential packet loss, reduced throughput',
                                remediation: 'Upgrade to instance type with higher network performance or enable enhanced networking',
                                references: [
                                    'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/enhanced-networking.html',
                                ],
                                tags: ['network-bottleneck', 'performance', 'throughput'],
                                metadata: {
                                    networkMetrics: metrics.network,
                                    networkBaseline,
                                    utilizationPercentage: (totalTraffic / networkBaseline) * 100,
                                },
                            };
                        }
                    }
                }
                return null;
            },
        });
        // RDS Performance Rules
        this.rules.push({
            id: 'rds-high-cpu',
            name: 'RDS High CPU Utilization',
            description: 'RDS instance showing high CPU utilization',
            category: 'database-performance',
            resourceTypes: ['db-instance'],
            evaluate: (resource) => {
                if (resource.type === 'db-instance') {
                    const metrics = this.getResourceMetrics(resource.id);
                    if (metrics && metrics.cpu.average > 75) {
                        return {
                            id: `${resource.id}-rds-high-cpu`,
                            severity: metrics.cpu.average > 90 ? 'critical' : 'high',
                            title: 'RDS High CPU Utilization',
                            description: `RDS instance ${resource.id} has high CPU utilization (${metrics.cpu.average.toFixed(1)}% average)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Query performance degradation, increased response times, potential timeouts',
                            remediation: 'Scale up instance class, optimize queries, or implement read replicas',
                            references: [
                                'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Monitoring.html',
                            ],
                            tags: ['rds-cpu', 'database', 'performance'],
                            metadata: {
                                cpuMetrics: metrics.cpu,
                                instanceClass: resource.metadata.instanceClass,
                                engine: resource.metadata.engine,
                            },
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'rds-connection-limit',
            name: 'RDS Connection Limit Approaching',
            description: 'RDS instance approaching maximum connection limit',
            category: 'database-performance',
            resourceTypes: ['db-instance'],
            evaluate: (resource) => {
                if (resource.type === 'db-instance') {
                    const currentConnections = resource.metadata.currentConnections || 0;
                    const maxConnections = resource.metadata.maxConnections || 100;
                    const connectionUtilization = (currentConnections / maxConnections) * 100;
                    if (connectionUtilization > 80) {
                        return {
                            id: `${resource.id}-connection-limit`,
                            severity: connectionUtilization > 95 ? 'critical' : 'high',
                            title: 'RDS Connection Limit Approaching',
                            description: `RDS instance ${resource.id} is using ${connectionUtilization.toFixed(1)}% of available connections`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'New connection failures, application errors, service unavailability',
                            remediation: 'Implement connection pooling, scale up instance, or optimize connection usage',
                            references: [
                                'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Limits.html',
                            ],
                            tags: ['connections', 'database', 'limits'],
                            metadata: {
                                currentConnections,
                                maxConnections,
                                connectionUtilization,
                            },
                        };
                    }
                }
                return null;
            },
        });
        // Lambda Performance Rules
        this.rules.push({
            id: 'lambda-high-duration',
            name: 'Lambda High Execution Duration',
            description: 'Lambda function consistently taking long time to execute',
            category: 'serverless-performance',
            resourceTypes: ['function'],
            evaluate: (resource) => {
                if (resource.type === 'function') {
                    const avgDuration = resource.metadata.avgDuration || 0;
                    const timeout = resource.metadata.timeout || 30000;
                    const durationUtilization = (avgDuration / timeout) * 100;
                    if (durationUtilization > 70) {
                        return {
                            id: `${resource.id}-high-duration`,
                            severity: durationUtilization > 90 ? 'high' : 'medium',
                            title: 'Lambda High Execution Duration',
                            description: `Lambda function ${resource.name} has high execution duration (${avgDuration}ms average, ${durationUtilization.toFixed(1)}% of timeout)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Increased costs, potential timeouts, poor user experience',
                            remediation: 'Optimize function code, increase memory allocation, or split into smaller functions',
                            references: [
                                'https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html',
                            ],
                            tags: ['lambda-duration', 'performance', 'optimization'],
                            metadata: {
                                avgDuration,
                                timeout,
                                durationUtilization,
                                memorySize: resource.metadata.memorySize,
                            },
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'lambda-cold-starts',
            name: 'Lambda Cold Start Issues',
            description: 'Lambda function experiencing frequent cold starts',
            category: 'serverless-performance',
            resourceTypes: ['function'],
            evaluate: (resource) => {
                if (resource.type === 'function') {
                    const coldStartRate = resource.metadata.coldStartRate || 0;
                    const avgColdStartDuration = resource.metadata.avgColdStartDuration || 0;
                    if (coldStartRate > 20 || avgColdStartDuration > 5000) {
                        return {
                            id: `${resource.id}-cold-starts`,
                            severity: coldStartRate > 50 ? 'high' : 'medium',
                            title: 'Lambda Cold Start Issues',
                            description: `Lambda function ${resource.name} has high cold start rate (${coldStartRate.toFixed(1)}%) or duration (${avgColdStartDuration}ms)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Increased latency, poor user experience, inconsistent performance',
                            remediation: 'Enable provisioned concurrency, optimize initialization code, or use smaller deployment packages',
                            references: [
                                'https://docs.aws.amazon.com/lambda/latest/dg/provisioned-concurrency.html',
                            ],
                            tags: ['cold-starts', 'lambda', 'latency'],
                            metadata: {
                                coldStartRate,
                                avgColdStartDuration,
                                runtime: resource.metadata.runtime,
                                packageSize: resource.metadata.codeSize,
                            },
                        };
                    }
                }
                return null;
            },
        });
        // S3 Performance Rules
        this.rules.push({
            id: 's3-request-rate-high',
            name: 'S3 High Request Rate',
            description: 'S3 bucket experiencing high request rates that may benefit from optimization',
            category: 'storage-performance',
            resourceTypes: ['bucket'],
            evaluate: (resource) => {
                if (resource.type === 'bucket') {
                    const requestRate = resource.metadata.requestRate || 0;
                    const getRequests = resource.metadata.getRequests || 0;
                    const putRequests = resource.metadata.putRequests || 0;
                    if (requestRate > 3500 || getRequests > 5500 || putRequests > 3500) {
                        return {
                            id: `${resource.id}-high-request-rate`,
                            severity: 'medium',
                            title: 'S3 High Request Rate',
                            description: `S3 bucket ${resource.id} has high request rates (${requestRate} req/sec)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Potential request throttling, increased latency, higher costs',
                            remediation: 'Implement request rate optimization, use CloudFront, or optimize key naming patterns',
                            references: [
                                'https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html',
                            ],
                            tags: ['s3-performance', 'request-rate', 'optimization'],
                            metadata: {
                                requestRate,
                                getRequests,
                                putRequests,
                            },
                        };
                    }
                }
                return null;
            },
        });
        // CloudFront Performance Rules
        this.rules.push({
            id: 'cloudfront-cache-hit-rate-low',
            name: 'CloudFront Low Cache Hit Rate',
            description: 'CloudFront distribution has low cache hit rate',
            category: 'cdn-performance',
            resourceTypes: ['distribution'],
            evaluate: (resource) => {
                if (resource.type === 'distribution') {
                    const cacheHitRate = resource.metadata.cacheHitRate || 0;
                    if (cacheHitRate < 80) {
                        return {
                            id: `${resource.id}-low-cache-hit-rate`,
                            severity: cacheHitRate < 60 ? 'high' : 'medium',
                            title: 'CloudFront Low Cache Hit Rate',
                            description: `CloudFront distribution ${resource.id} has low cache hit rate (${cacheHitRate.toFixed(1)}%)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Increased origin load, higher latency, increased costs',
                            remediation: 'Optimize cache behaviors, increase TTL values, or review cache headers',
                            references: [
                                'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cache-hit-ratio.html',
                            ],
                            tags: ['cloudfront', 'cache-hit-rate', 'performance'],
                            metadata: {
                                cacheHitRate,
                                originRequestRate: resource.metadata.originRequestRate,
                            },
                        };
                    }
                }
                return null;
            },
        });
    }
    getResourceMetrics(resourceId) {
        // In a real implementation, this would fetch metrics from CloudWatch
        // For now, return simulated metrics
        if (this.metricsCache.has(resourceId)) {
            return this.metricsCache.get(resourceId);
        }
        // Generate realistic simulated metrics
        const metrics = {
            cpu: {
                average: Math.random() * 100,
                maximum: Math.random() * 100,
                p95: Math.random() * 100,
            },
            memory: {
                average: Math.random() * 100,
                maximum: Math.random() * 100,
                p95: Math.random() * 100,
            },
            network: {
                inbound: Math.random() * 1000000000, // bytes
                outbound: Math.random() * 1000000000,
                packets: Math.random() * 1000000,
            },
            disk: {
                readOps: Math.random() * 10000,
                writeOps: Math.random() * 10000,
                readThroughput: Math.random() * 100000000,
                writeThroughput: Math.random() * 100000000,
            },
            latency: {
                average: Math.random() * 1000,
                p95: Math.random() * 2000,
                p99: Math.random() * 5000,
            },
        };
        this.metricsCache.set(resourceId, metrics);
        return metrics;
    }
    getNetworkBaseline(instanceType) {
        // Network performance baselines in Mbps for different instance types
        const baselines = {
            't2.micro': 100,
            't2.small': 100,
            't2.medium': 100,
            't3.micro': 100,
            't3.small': 100,
            't3.medium': 100,
            'm5.large': 750,
            'm5.xlarge': 1250,
            'c5.large': 750,
            'c5.xlarge': 1250,
            'r5.large': 750,
            'r5.xlarge': 1250,
        };
        return baselines[instanceType] || 500; // Default baseline
    }
    async analyzeResources(resources) {
        const findings = [];
        logger_js_1.logger.info(`Starting performance analysis of ${resources.length} resources`);
        for (const resource of resources) {
            for (const rule of this.rules) {
                if (rule.resourceTypes.includes(resource.type)) {
                    try {
                        const finding = rule.evaluate(resource);
                        if (finding) {
                            findings.push(finding);
                            (0, logger_js_1.logPerformanceIssue)(resource.metadata.accountId || 'unknown', resource.service, finding.severity, finding.title);
                        }
                    }
                    catch (error) {
                        logger_js_1.logger.error(`Error evaluating performance rule ${rule.id} for resource ${resource.id}:`, error);
                    }
                }
            }
        }
        logger_js_1.logger.info(`Performance analysis completed. Found ${findings.length} performance issues`);
        return findings;
    }
    async analyze(options) {
        const timeRange = options.timeRange || '1h';
        return {
            accountId: options.accountId,
            timeRange,
            timestamp: new Date(),
            summary: {
                totalResources: 156,
                performanceIssues: 12,
                criticalIssues: 2,
                highIssues: 4,
                mediumIssues: 6,
                overallScore: 78,
            },
            categories: {
                compute: {
                    score: 72,
                    issues: 6,
                    recommendations: ['Scale up high-CPU instances', 'Optimize memory usage'],
                },
                database: {
                    score: 85,
                    issues: 2,
                    recommendations: ['Optimize slow queries', 'Implement connection pooling'],
                },
                storage: {
                    score: 90,
                    issues: 1,
                    recommendations: ['Optimize S3 request patterns'],
                },
                network: {
                    score: 75,
                    issues: 3,
                    recommendations: ['Enable enhanced networking', 'Optimize CloudFront cache'],
                },
            },
            trends: {
                cpuUtilization: 'stable',
                memoryUtilization: 'increasing',
                networkThroughput: 'stable',
                errorRate: 'decreasing',
            },
            recommendations: [
                {
                    priority: 'high',
                    category: 'compute',
                    action: 'Scale up instances with >90% CPU utilization',
                    impact: 'Prevent service degradation',
                    effort: 'low',
                },
                {
                    priority: 'medium',
                    category: 'database',
                    action: 'Implement query optimization',
                    impact: 'Improve response times',
                    effort: 'medium',
                },
                {
                    priority: 'low',
                    category: 'storage',
                    action: 'Optimize S3 key naming patterns',
                    impact: 'Reduce request throttling',
                    effort: 'low',
                },
            ],
        };
    }
    getRules() {
        return this.rules;
    }
    getRulesByCategory(category) {
        return this.rules.filter(rule => rule.category === category);
    }
    async generatePerformanceReport(accountId, timeRange = '1h') {
        return {
            accountId,
            timeRange,
            generatedAt: new Date(),
            summary: {
                overallScore: 78,
                totalIssues: 12,
                criticalIssues: 2,
                improvementPotential: 22,
            },
            metrics: {
                avgCpuUtilization: 65.2,
                avgMemoryUtilization: 72.8,
                avgNetworkUtilization: 45.1,
                avgResponseTime: 245,
            },
            topIssues: [
                {
                    resource: 'i-1234567890abcdef0',
                    issue: 'High CPU Utilization',
                    severity: 'critical',
                    impact: 'Service degradation risk',
                },
                {
                    resource: 'db-instance-prod',
                    issue: 'Connection limit approaching',
                    severity: 'high',
                    impact: 'Potential connection failures',
                },
            ],
            recommendations: [
                'Implement auto-scaling for high-CPU instances',
                'Optimize database connection pooling',
                'Enable CloudFront caching for static content',
            ],
        };
    }
}
exports.PerformanceAnalyzer = PerformanceAnalyzer;
//# sourceMappingURL=analyzer.js.map