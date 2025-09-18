"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CostAnalyzer = void 0;
const logger_js_1 = require("../utils/logger.js");
class CostAnalyzer {
    rules = [];
    pricingData = new Map();
    constructor() {
        this.initializeRules();
        this.initializePricingData();
    }
    initializePricingData() {
        // Mock pricing data - in production, this would come from AWS Pricing API
        this.pricingData.set('ec2-pricing', {
            't2.micro': { hourly: 0.0116, monthly: 8.47 },
            't2.small': { hourly: 0.023, monthly: 16.79 },
            't2.medium': { hourly: 0.0464, monthly: 33.87 },
            't3.micro': { hourly: 0.0104, monthly: 7.59 },
            't3.small': { hourly: 0.0208, monthly: 15.18 },
            't3.medium': { hourly: 0.0416, monthly: 30.37 },
            'm5.large': { hourly: 0.096, monthly: 70.08 },
            'm5.xlarge': { hourly: 0.192, monthly: 140.16 },
            'c5.large': { hourly: 0.085, monthly: 62.05 },
            'r5.large': { hourly: 0.126, monthly: 91.98 },
        });
        this.pricingData.set('rds-pricing', {
            'db.t3.micro': { hourly: 0.017, monthly: 12.41 },
            'db.t3.small': { hourly: 0.034, monthly: 24.82 },
            'db.t3.medium': { hourly: 0.068, monthly: 49.64 },
            'db.m5.large': { hourly: 0.192, monthly: 140.16 },
            'db.r5.large': { hourly: 0.24, monthly: 175.20 },
        });
        this.pricingData.set('s3-pricing', {
            'standard': { perGB: 0.023 },
            'ia': { perGB: 0.0125 },
            'glacier': { perGB: 0.004 },
            'deep-archive': { perGB: 0.00099 },
        });
    }
    initializeRules() {
        // EC2 Cost Optimization Rules
        this.rules.push({
            id: 'ec2-underutilized-instance',
            name: 'Underutilized EC2 Instance',
            description: 'EC2 instance with low CPU utilization',
            category: 'compute-optimization',
            resourceTypes: ['instance'],
            evaluate: (resource) => {
                if (resource.type === 'instance' && resource.metadata.state === 'running') {
                    // Simulate CPU utilization check
                    const avgCpuUtilization = resource.metadata.avgCpuUtilization || Math.random() * 100;
                    if (avgCpuUtilization < 10) {
                        const instanceType = resource.metadata.instanceType;
                        const pricing = this.pricingData.get('ec2-pricing');
                        const currentCost = pricing?.[instanceType]?.monthly || 50;
                        const potentialSavings = currentCost * 0.8; // 80% savings by stopping/downsizing
                        return {
                            id: `${resource.id}-underutilized`,
                            severity: 'medium',
                            title: 'Underutilized EC2 Instance',
                            description: `EC2 instance ${resource.id} has low CPU utilization (${avgCpuUtilization.toFixed(1)}%)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            potentialSavings,
                            remediation: 'Consider stopping, downsizing, or consolidating this instance',
                            references: [
                                'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/monitoring-instances-status-check.html',
                            ],
                            tags: ['underutilized', 'compute', 'rightsizing'],
                            metadata: {
                                avgCpuUtilization,
                                instanceType,
                                currentMonthlyCost: currentCost,
                            },
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'ec2-old-generation-instance',
            name: 'Old Generation EC2 Instance',
            description: 'EC2 instance using old generation instance type',
            category: 'compute-optimization',
            resourceTypes: ['instance'],
            evaluate: (resource) => {
                if (resource.type === 'instance') {
                    const instanceType = resource.metadata.instanceType;
                    const oldGenerations = ['t2', 'm4', 'c4', 'r4', 'm3', 'c3', 'r3'];
                    const isOldGeneration = oldGenerations.some(gen => instanceType?.startsWith(gen));
                    if (isOldGeneration) {
                        const pricing = this.pricingData.get('ec2-pricing');
                        const currentCost = pricing?.[instanceType]?.monthly || 50;
                        // Estimate 20% savings with newer generation
                        const potentialSavings = currentCost * 0.2;
                        return {
                            id: `${resource.id}-old-generation`,
                            severity: 'low',
                            title: 'Old Generation EC2 Instance',
                            description: `EC2 instance ${resource.id} is using old generation instance type ${instanceType}`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            potentialSavings,
                            remediation: 'Upgrade to newer generation instance type for better price-performance ratio',
                            references: [
                                'https://aws.amazon.com/ec2/instance-types/',
                            ],
                            tags: ['old-generation', 'compute', 'modernization'],
                            metadata: {
                                instanceType,
                                currentMonthlyCost: currentCost,
                            },
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'ec2-unattached-volume',
            name: 'Unattached EBS Volume',
            description: 'EBS volume is not attached to any instance',
            category: 'storage-optimization',
            resourceTypes: ['volume'],
            evaluate: (resource) => {
                if (resource.type === 'volume' && resource.metadata.state === 'available') {
                    const volumeSize = resource.metadata.size || 8;
                    const volumeType = resource.metadata.volumeType || 'gp2';
                    // Estimate monthly cost based on volume type and size
                    const costPerGB = volumeType === 'gp3' ? 0.08 : 0.10;
                    const monthlyCost = volumeSize * costPerGB;
                    return {
                        id: `${resource.id}-unattached`,
                        severity: 'medium',
                        title: 'Unattached EBS Volume',
                        description: `EBS volume ${resource.id} (${volumeSize}GB) is not attached to any instance`,
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            service: resource.service,
                            region: resource.region,
                        },
                        potentialSavings: monthlyCost,
                        remediation: 'Delete unused volume or create snapshot if data needs to be preserved',
                        references: [
                            'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ebs-volumes.html',
                        ],
                        tags: ['unattached', 'storage', 'waste'],
                        metadata: {
                            volumeSize,
                            volumeType,
                            monthlyCost,
                        },
                    };
                }
                return null;
            },
        });
        // RDS Cost Optimization Rules
        this.rules.push({
            id: 'rds-oversized-instance',
            name: 'Oversized RDS Instance',
            description: 'RDS instance may be oversized for current workload',
            category: 'database-optimization',
            resourceTypes: ['db-instance'],
            evaluate: (resource) => {
                if (resource.type === 'db-instance') {
                    const instanceClass = resource.metadata.instanceClass;
                    const allocatedStorage = resource.metadata.allocatedStorage || 20;
                    // Simulate connection and CPU utilization check
                    const avgConnections = resource.metadata.avgConnections || Math.random() * 100;
                    const avgCpuUtilization = resource.metadata.avgCpuUtilization || Math.random() * 100;
                    if (avgConnections < 10 && avgCpuUtilization < 20) {
                        const pricing = this.pricingData.get('rds-pricing');
                        const currentCost = pricing?.[instanceClass]?.monthly || 100;
                        // Estimate 40% savings by downsizing
                        const potentialSavings = currentCost * 0.4;
                        return {
                            id: `${resource.id}-oversized`,
                            severity: 'medium',
                            title: 'Oversized RDS Instance',
                            description: `RDS instance ${resource.id} appears oversized (${avgConnections.toFixed(0)} avg connections, ${avgCpuUtilization.toFixed(1)}% CPU)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            potentialSavings,
                            remediation: 'Consider downsizing to a smaller instance class',
                            references: [
                                'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.DBInstanceClass.html',
                            ],
                            tags: ['oversized', 'database', 'rightsizing'],
                            metadata: {
                                instanceClass,
                                avgConnections,
                                avgCpuUtilization,
                                currentMonthlyCost: currentCost,
                            },
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'rds-no-multi-az-dev',
            name: 'Multi-AZ enabled for development RDS',
            description: 'Development RDS instance has Multi-AZ enabled',
            category: 'database-optimization',
            resourceTypes: ['db-instance'],
            evaluate: (resource) => {
                if (resource.type === 'db-instance' && resource.metadata.multiAZ) {
                    const environment = resource.tags?.Environment?.toLowerCase() ||
                        resource.tags?.Env?.toLowerCase() ||
                        resource.name?.toLowerCase() || '';
                    const isDevelopment = ['dev', 'development', 'test', 'staging'].some(env => environment.includes(env));
                    if (isDevelopment) {
                        const instanceClass = resource.metadata.instanceClass;
                        const pricing = this.pricingData.get('rds-pricing');
                        const currentCost = pricing?.[instanceClass]?.monthly || 100;
                        // Multi-AZ roughly doubles the cost
                        const potentialSavings = currentCost * 0.5;
                        return {
                            id: `${resource.id}-unnecessary-multi-az`,
                            severity: 'medium',
                            title: 'Unnecessary Multi-AZ for Development RDS',
                            description: `Development RDS instance ${resource.id} has Multi-AZ enabled`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            potentialSavings,
                            remediation: 'Disable Multi-AZ for development/test environments',
                            references: [
                                'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html',
                            ],
                            tags: ['multi-az', 'development', 'unnecessary'],
                            metadata: {
                                environment,
                                instanceClass,
                                currentMonthlyCost: currentCost,
                            },
                        };
                    }
                }
                return null;
            },
        });
        // S3 Cost Optimization Rules
        this.rules.push({
            id: 's3-lifecycle-policy-missing',
            name: 'S3 Bucket without lifecycle policy',
            description: 'S3 bucket lacks lifecycle policy for cost optimization',
            category: 'storage-optimization',
            resourceTypes: ['bucket'],
            evaluate: (resource) => {
                if (resource.type === 'bucket') {
                    const hasLifecyclePolicy = resource.metadata.lifecyclePolicy || false;
                    if (!hasLifecyclePolicy) {
                        // Estimate potential savings based on bucket size (simulated)
                        const estimatedSizeGB = resource.metadata.estimatedSizeGB || Math.random() * 1000;
                        const standardCost = estimatedSizeGB * 0.023; // Standard storage cost
                        const potentialSavings = standardCost * 0.3; // 30% savings with lifecycle policies
                        return {
                            id: `${resource.id}-no-lifecycle`,
                            severity: 'low',
                            title: 'S3 Bucket without lifecycle policy',
                            description: `S3 bucket ${resource.id} lacks lifecycle policy for automatic cost optimization`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            potentialSavings,
                            remediation: 'Implement lifecycle policies to transition objects to cheaper storage classes',
                            references: [
                                'https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lifecycle-mgmt.html',
                            ],
                            tags: ['lifecycle', 'storage', 'automation'],
                            metadata: {
                                estimatedSizeGB,
                                currentMonthlyCost: standardCost,
                            },
                        };
                    }
                }
                return null;
            },
        });
        // Lambda Cost Optimization Rules
        this.rules.push({
            id: 'lambda-over-provisioned-memory',
            name: 'Over-provisioned Lambda function',
            description: 'Lambda function has more memory allocated than needed',
            category: 'compute-optimization',
            resourceTypes: ['function'],
            evaluate: (resource) => {
                if (resource.type === 'function') {
                    const memorySize = resource.metadata.memorySize || 128;
                    const avgMemoryUsed = resource.metadata.avgMemoryUsed || Math.random() * memorySize;
                    if (memorySize > 512 && avgMemoryUsed < memorySize * 0.5) {
                        // Estimate monthly cost based on memory and execution time
                        const avgExecutions = resource.metadata.avgExecutions || 1000;
                        const avgDuration = resource.metadata.avgDuration || 1000; // ms
                        const currentCost = this.calculateLambdaCost(memorySize, avgExecutions, avgDuration);
                        const optimizedMemory = Math.max(128, Math.ceil(avgMemoryUsed * 1.2));
                        const optimizedCost = this.calculateLambdaCost(optimizedMemory, avgExecutions, avgDuration);
                        const potentialSavings = currentCost - optimizedCost;
                        return {
                            id: `${resource.id}-over-provisioned`,
                            severity: 'low',
                            title: 'Over-provisioned Lambda function',
                            description: `Lambda function ${resource.name} has ${memorySize}MB allocated but uses only ${avgMemoryUsed.toFixed(0)}MB on average`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            potentialSavings,
                            remediation: `Reduce memory allocation to ${optimizedMemory}MB`,
                            references: [
                                'https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html',
                            ],
                            tags: ['over-provisioned', 'lambda', 'memory'],
                            metadata: {
                                currentMemory: memorySize,
                                avgMemoryUsed,
                                recommendedMemory: optimizedMemory,
                                currentMonthlyCost: currentCost,
                            },
                        };
                    }
                }
                return null;
            },
        });
    }
    calculateLambdaCost(memoryMB, executions, durationMs) {
        // AWS Lambda pricing calculation
        const requestCost = executions * 0.0000002; // $0.20 per 1M requests
        const computeCost = (memoryMB / 1024) * (durationMs / 1000) * executions * 0.0000166667; // GB-seconds
        return requestCost + computeCost;
    }
    async analyzeResources(resources) {
        const findings = [];
        logger_js_1.logger.info(`Starting cost analysis of ${resources.length} resources`);
        for (const resource of resources) {
            for (const rule of this.rules) {
                if (rule.resourceTypes.includes(resource.type)) {
                    try {
                        const finding = rule.evaluate(resource);
                        if (finding) {
                            findings.push(finding);
                            (0, logger_js_1.logCostOptimization)(resource.metadata.accountId || 'unknown', resource.service, finding.potentialSavings, finding.title);
                        }
                    }
                    catch (error) {
                        logger_js_1.logger.error(`Error evaluating cost rule ${rule.id} for resource ${resource.id}:`, error);
                    }
                }
            }
        }
        logger_js_1.logger.info(`Cost analysis completed. Found ${findings.length} cost optimization opportunities`);
        return findings;
    }
    async analyze(options) {
        // This would perform a comprehensive cost analysis
        // For now, return a mock analysis result
        const timeRange = options.timeRange || '30d';
        return {
            accountId: options.accountId,
            timeRange,
            timestamp: new Date(),
            summary: {
                totalMonthlyCost: 15420.50,
                potentialSavings: 3240.75,
                savingsPercentage: 21,
                optimizationOpportunities: 23,
            },
            breakdown: {
                compute: {
                    current: 8500.00,
                    potential: 6200.00,
                    savings: 2300.00,
                    opportunities: ['Rightsize EC2 instances', 'Use Spot instances', 'Optimize Lambda memory'],
                },
                storage: {
                    current: 3200.00,
                    potential: 2400.00,
                    savings: 800.00,
                    opportunities: ['Implement S3 lifecycle policies', 'Delete unused EBS volumes'],
                },
                database: {
                    current: 2800.00,
                    potential: 2650.00,
                    savings: 150.00,
                    opportunities: ['Disable Multi-AZ for dev environments', 'Rightsize RDS instances'],
                },
                networking: {
                    current: 920.50,
                    potential: 920.50,
                    savings: 0,
                    opportunities: [],
                },
            },
            recommendations: [
                {
                    category: 'compute',
                    action: 'Rightsize EC2 instances',
                    impact: 'High',
                    savings: 1800.00,
                    effort: 'Medium',
                },
                {
                    category: 'storage',
                    action: 'Implement S3 lifecycle policies',
                    impact: 'Medium',
                    savings: 600.00,
                    effort: 'Low',
                },
                {
                    category: 'compute',
                    action: 'Use Spot instances for non-critical workloads',
                    impact: 'High',
                    savings: 500.00,
                    effort: 'High',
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
    async generateCostReport(accountId, timeRange = '30d') {
        return {
            accountId,
            timeRange,
            generatedAt: new Date(),
            summary: {
                totalCost: 15420.50,
                projectedCost: 12179.75,
                potentialSavings: 3240.75,
                savingsPercentage: 21.0,
            },
            trends: {
                costTrend: 'increasing',
                monthOverMonth: 5.2,
                yearOverYear: 18.7,
            },
            topCostDrivers: [
                { service: 'EC2', cost: 8500.00, percentage: 55.1 },
                { service: 'S3', cost: 3200.00, percentage: 20.8 },
                { service: 'RDS', cost: 2800.00, percentage: 18.2 },
                { service: 'Lambda', cost: 920.50, percentage: 6.0 },
            ],
            recommendations: [
                'Implement automated rightsizing for EC2 instances',
                'Set up S3 lifecycle policies for long-term storage',
                'Review and optimize RDS instance configurations',
                'Consider Reserved Instances for predictable workloads',
            ],
        };
    }
}
exports.CostAnalyzer = CostAnalyzer;
//# sourceMappingURL=analyzer.js.map