"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PerformanceAgent = void 0;
const logger_1 = require("../../mcp-core/src/utils/logger");
class PerformanceAgent {
    rules = [];
    constructor() {
        this.initializeRules();
    }
    async executeAssessment(task) {
        logger_1.logger.logAssessmentProgress(`Starting performance assessment for account ${task.accountId}`);
        try {
            const context = await this.buildPerformanceContext(task);
            const analysisResult = await this.analyzePerformance(task.resources, context);
            const result = {
                taskId: task.id,
                accountId: task.accountId,
                type: 'performance',
                status: 'completed',
                findings: analysisResult.findings,
                recommendations: analysisResult.recommendations,
                score: analysisResult.overallScore,
                metadata: {
                    resourcesAnalyzed: analysisResult.metrics.resourcesAnalyzed,
                    performanceIssues: analysisResult.metrics.performanceIssues,
                    optimizationOpportunities: analysisResult.metrics.optimizationOpportunities,
                    categories: analysisResult.categories,
                    executionTime: Date.now() - task.createdAt.getTime()
                },
                createdAt: new Date(),
                updatedAt: new Date()
            };
            logger_1.logger.logAssessmentProgress(`Performance assessment completed for account ${task.accountId}`);
            return result;
        }
        catch (error) {
            logger_1.logger.logError('Performance assessment failed', error, { taskId: task.id });
            throw error;
        }
    }
    async buildPerformanceContext(task) {
        const endTime = new Date();
        const startTime = new Date(endTime.getTime() - (7 * 24 * 60 * 60 * 1000)); // 7 days ago
        return {
            metrics: await this.gatherPerformanceMetrics(task.resources, startTime, endTime),
            thresholds: {
                cpuUtilization: 80,
                memoryUtilization: 85,
                diskUtilization: 90,
                networkUtilization: 80,
                responseTime: 2000, // ms
                throughput: 1000 // requests/min
            },
            timeRange: { start: startTime, end: endTime },
            region: task.region,
            account: task.accountId
        };
    }
    async gatherPerformanceMetrics(resources, startTime, endTime) {
        // In a real implementation, this would fetch actual CloudWatch metrics
        return {
            cpu: { average: 45, peak: 78, trend: 'stable' },
            memory: { average: 62, peak: 89, trend: 'increasing' },
            disk: { average: 34, peak: 67, trend: 'stable' },
            network: { average: 23, peak: 56, trend: 'decreasing' },
            responseTime: { average: 850, peak: 2100, trend: 'stable' },
            throughput: { average: 1250, peak: 3400, trend: 'increasing' }
        };
    }
    async analyzePerformance(resources, context) {
        const findings = [];
        const recommendations = [];
        const categories = {
            compute: { score: 100, issues: 0 },
            storage: { score: 100, issues: 0 },
            network: { score: 100, issues: 0 },
            database: { score: 100, issues: 0 },
            cache: { score: 100, issues: 0 }
        };
        for (const resource of resources) {
            for (const rule of this.rules) {
                const ruleFindings = await rule.check(resource, context);
                findings.push(...ruleFindings);
                // Update category scores based on findings
                if (ruleFindings.length > 0) {
                    categories[rule.category].issues += ruleFindings.length;
                    categories[rule.category].score = Math.max(0, categories[rule.category].score - (ruleFindings.length * 10));
                }
            }
        }
        // Generate recommendations based on findings
        recommendations.push(...this.generateRecommendations(findings, context));
        const overallScore = Math.round(Object.values(categories).reduce((sum, cat) => sum + cat.score, 0) / 5);
        return {
            overallScore,
            findings,
            recommendations,
            metrics: {
                resourcesAnalyzed: resources.length,
                performanceIssues: findings.length,
                optimizationOpportunities: recommendations.length,
                potentialSavings: this.calculatePotentialSavings(recommendations)
            },
            categories
        };
    }
    generateRecommendations(findings, context) {
        const recommendations = [];
        const findingsByType = this.groupFindingsByType(findings);
        // CPU optimization recommendations
        if (findingsByType['high-cpu-utilization']?.length > 0) {
            recommendations.push({
                id: `perf-cpu-${Date.now()}`,
                type: 'performance',
                priority: 'high',
                title: 'Optimize High CPU Utilization',
                description: 'Multiple resources showing high CPU utilization patterns',
                impact: 'Improved application performance and reduced costs',
                effort: 'medium',
                savings: { min: 200, max: 800, currency: 'USD', period: 'monthly' },
                steps: [
                    'Analyze CPU usage patterns and identify peak hours',
                    'Consider auto-scaling policies for variable workloads',
                    'Evaluate instance types for better CPU-to-workload ratio',
                    'Implement application-level optimizations'
                ],
                resources: findingsByType['high-cpu-utilization'].map(f => f.resourceId),
                tags: ['performance', 'cpu', 'optimization']
            });
        }
        // Memory optimization recommendations
        if (findingsByType['high-memory-utilization']?.length > 0) {
            recommendations.push({
                id: `perf-memory-${Date.now()}`,
                type: 'performance',
                priority: 'high',
                title: 'Address Memory Pressure Issues',
                description: 'Resources experiencing high memory utilization',
                impact: 'Prevent performance degradation and potential outages',
                effort: 'medium',
                savings: { min: 150, max: 600, currency: 'USD', period: 'monthly' },
                steps: [
                    'Monitor memory usage patterns and identify memory leaks',
                    'Optimize application memory usage',
                    'Consider memory-optimized instance types',
                    'Implement memory caching strategies'
                ],
                resources: findingsByType['high-memory-utilization'].map(f => f.resourceId),
                tags: ['performance', 'memory', 'optimization']
            });
        }
        // Storage performance recommendations
        if (findingsByType['slow-storage-performance']?.length > 0) {
            recommendations.push({
                id: `perf-storage-${Date.now()}`,
                type: 'performance',
                priority: 'medium',
                title: 'Improve Storage Performance',
                description: 'Storage resources showing performance bottlenecks',
                impact: 'Faster data access and improved application responsiveness',
                effort: 'low',
                savings: { min: 100, max: 400, currency: 'USD', period: 'monthly' },
                steps: [
                    'Upgrade to higher IOPS storage types (gp3, io2)',
                    'Implement storage caching layers',
                    'Optimize database queries and indexing',
                    'Consider storage tiering strategies'
                ],
                resources: findingsByType['slow-storage-performance'].map(f => f.resourceId),
                tags: ['performance', 'storage', 'iops']
            });
        }
        return recommendations;
    }
    groupFindingsByType(findings) {
        return findings.reduce((groups, finding) => {
            const type = finding.metadata?.performanceType || 'general';
            if (!groups[type])
                groups[type] = [];
            groups[type].push(finding);
            return groups;
        }, {});
    }
    calculatePotentialSavings(recommendations) {
        return recommendations.reduce((total, rec) => {
            return total + (rec.savings?.max || 0);
        }, 0);
    }
    initializeRules() {
        this.rules = [
            // EC2 Performance Rules
            {
                id: 'ec2-high-cpu-utilization',
                name: 'High CPU Utilization',
                description: 'EC2 instances with consistently high CPU usage',
                severity: 'high',
                category: 'compute',
                check: async (resource, context) => {
                    if (resource.type !== 'EC2::Instance')
                        return [];
                    const cpuAverage = context.metrics.cpu.average;
                    if (cpuAverage > context.thresholds.cpuUtilization) {
                        return [{
                                id: `cpu-high-${resource.id}`,
                                resourceId: resource.id,
                                resourceType: resource.type,
                                severity: 'high',
                                category: 'performance',
                                title: 'High CPU Utilization Detected',
                                description: `Instance ${resource.id} has average CPU utilization of ${cpuAverage}%`,
                                recommendation: 'Consider upgrading instance type or implementing auto-scaling',
                                metadata: {
                                    performanceType: 'high-cpu-utilization',
                                    cpuUtilization: cpuAverage,
                                    threshold: context.thresholds.cpuUtilization
                                }
                            }];
                    }
                    return [];
                }
            },
            {
                id: 'ec2-high-memory-utilization',
                name: 'High Memory Utilization',
                description: 'EC2 instances with high memory usage',
                severity: 'high',
                category: 'compute',
                check: async (resource, context) => {
                    if (resource.type !== 'EC2::Instance')
                        return [];
                    const memoryAverage = context.metrics.memory.average;
                    if (memoryAverage > context.thresholds.memoryUtilization) {
                        return [{
                                id: `memory-high-${resource.id}`,
                                resourceId: resource.id,
                                resourceType: resource.type,
                                severity: 'high',
                                category: 'performance',
                                title: 'High Memory Utilization Detected',
                                description: `Instance ${resource.id} has average memory utilization of ${memoryAverage}%`,
                                recommendation: 'Consider memory-optimized instance types or application optimization',
                                metadata: {
                                    performanceType: 'high-memory-utilization',
                                    memoryUtilization: memoryAverage,
                                    threshold: context.thresholds.memoryUtilization
                                }
                            }];
                    }
                    return [];
                }
            },
            // RDS Performance Rules
            {
                id: 'rds-slow-queries',
                name: 'Slow Database Queries',
                description: 'RDS instances with slow query performance',
                severity: 'medium',
                category: 'database',
                check: async (resource, context) => {
                    if (resource.type !== 'RDS::DBInstance')
                        return [];
                    const responseTime = context.metrics.responseTime.average;
                    if (responseTime > context.thresholds.responseTime) {
                        return [{
                                id: `rds-slow-${resource.id}`,
                                resourceId: resource.id,
                                resourceType: resource.type,
                                severity: 'medium',
                                category: 'performance',
                                title: 'Slow Database Response Time',
                                description: `Database ${resource.id} has average response time of ${responseTime}ms`,
                                recommendation: 'Optimize queries, add indexes, or consider read replicas',
                                metadata: {
                                    performanceType: 'slow-database-queries',
                                    responseTime: responseTime,
                                    threshold: context.thresholds.responseTime
                                }
                            }];
                    }
                    return [];
                }
            },
            // S3 Performance Rules
            {
                id: 's3-slow-access',
                name: 'Slow S3 Access Patterns',
                description: 'S3 buckets with suboptimal access patterns',
                severity: 'low',
                category: 'storage',
                check: async (resource, context) => {
                    if (resource.type !== 'S3::Bucket')
                        return [];
                    // Check for frequent small object access patterns
                    const throughput = context.metrics.throughput.average;
                    if (throughput < context.thresholds.throughput * 0.5) {
                        return [{
                                id: `s3-slow-${resource.id}`,
                                resourceId: resource.id,
                                resourceType: resource.type,
                                severity: 'low',
                                category: 'performance',
                                title: 'Suboptimal S3 Access Pattern',
                                description: `Bucket ${resource.id} shows low throughput patterns`,
                                recommendation: 'Consider CloudFront distribution or S3 Transfer Acceleration',
                                metadata: {
                                    performanceType: 'slow-storage-performance',
                                    throughput: throughput,
                                    threshold: context.thresholds.throughput
                                }
                            }];
                    }
                    return [];
                }
            },
            // Lambda Performance Rules
            {
                id: 'lambda-cold-starts',
                name: 'Lambda Cold Start Issues',
                description: 'Lambda functions with frequent cold starts',
                severity: 'medium',
                category: 'compute',
                check: async (resource, context) => {
                    if (resource.type !== 'Lambda::Function')
                        return [];
                    // Simulate cold start detection logic
                    const responseTime = context.metrics.responseTime.average;
                    if (responseTime > 1000) { // 1 second threshold for Lambda
                        return [{
                                id: `lambda-cold-${resource.id}`,
                                resourceId: resource.id,
                                resourceType: resource.type,
                                severity: 'medium',
                                category: 'performance',
                                title: 'Lambda Cold Start Performance Issue',
                                description: `Function ${resource.id} experiencing cold start delays`,
                                recommendation: 'Consider provisioned concurrency or optimize initialization code',
                                metadata: {
                                    performanceType: 'lambda-cold-starts',
                                    responseTime: responseTime,
                                    threshold: 1000
                                }
                            }];
                    }
                    return [];
                }
            }
        ];
    }
}
exports.PerformanceAgent = PerformanceAgent;
//# sourceMappingURL=performance-agent.js.map