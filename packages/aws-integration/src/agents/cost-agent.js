"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CostAgent = void 0;
class CostAgent {
    connector;
    rules = new Map();
    constructor(connector) {
        this.connector = connector;
        this.initializeCostRules();
    }
    initializeCostRules() {
        // EC2 Cost Optimization Rules
        this.addRule({
            id: 'ec2-underutilized-instances',
            name: 'EC2 Underutilized Instances',
            description: 'Identify EC2 instances with low CPU utilization that can be rightsized',
            category: 'rightsizing',
            service: 'ec2',
            resourceType: 'instance',
            enabled: true,
            potentialSavings: 'high',
            check: this.checkUnderutilizedEC2Instances.bind(this),
        });
        this.addRule({
            id: 'ec2-stopped-instances',
            name: 'EC2 Stopped Instances',
            description: 'Identify stopped EC2 instances that are still incurring costs',
            category: 'unused-resources',
            service: 'ec2',
            resourceType: 'instance',
            enabled: true,
            potentialSavings: 'medium',
            check: this.checkStoppedEC2Instances.bind(this),
        });
        this.addRule({
            id: 'ec2-unattached-volumes',
            name: 'EC2 Unattached EBS Volumes',
            description: 'Identify EBS volumes that are not attached to any instance',
            category: 'unused-resources',
            service: 'ec2',
            resourceType: 'volume',
            enabled: true,
            potentialSavings: 'medium',
            check: this.checkUnattachedEBSVolumes.bind(this),
        });
        this.addRule({
            id: 'ec2-old-snapshots',
            name: 'EC2 Old EBS Snapshots',
            description: 'Identify old EBS snapshots that can be deleted',
            category: 'storage-optimization',
            service: 'ec2',
            resourceType: 'snapshot',
            enabled: true,
            potentialSavings: 'low',
            check: this.checkOldEBSSnapshots.bind(this),
        });
        this.addRule({
            id: 'ec2-reserved-instance-opportunities',
            name: 'EC2 Reserved Instance Opportunities',
            description: 'Identify opportunities to purchase Reserved Instances',
            category: 'reserved-instances',
            service: 'ec2',
            resourceType: 'instance',
            enabled: true,
            potentialSavings: 'high',
            check: this.checkReservedInstanceOpportunities.bind(this),
        });
        // RDS Cost Optimization Rules
        this.addRule({
            id: 'rds-underutilized-instances',
            name: 'RDS Underutilized Instances',
            description: 'Identify RDS instances with low utilization',
            category: 'rightsizing',
            service: 'rds',
            resourceType: 'db-instance',
            enabled: true,
            potentialSavings: 'high',
            check: this.checkUnderutilizedRDSInstances.bind(this),
        });
        this.addRule({
            id: 'rds-idle-instances',
            name: 'RDS Idle Instances',
            description: 'Identify RDS instances with no connections',
            category: 'unused-resources',
            service: 'rds',
            resourceType: 'db-instance',
            enabled: true,
            potentialSavings: 'high',
            check: this.checkIdleRDSInstances.bind(this),
        });
        // S3 Cost Optimization Rules
        this.addRule({
            id: 's3-storage-class-optimization',
            name: 'S3 Storage Class Optimization',
            description: 'Identify opportunities to move S3 objects to cheaper storage classes',
            category: 'storage-optimization',
            service: 's3',
            resourceType: 'bucket',
            enabled: true,
            potentialSavings: 'medium',
            check: this.checkS3StorageClassOptimization.bind(this),
        });
        this.addRule({
            id: 's3-incomplete-multipart-uploads',
            name: 'S3 Incomplete Multipart Uploads',
            description: 'Identify incomplete multipart uploads that are incurring costs',
            category: 'unused-resources',
            service: 's3',
            resourceType: 'bucket',
            enabled: true,
            potentialSavings: 'low',
            check: this.checkIncompleteMultipartUploads.bind(this),
        });
        // Lambda Cost Optimization Rules
        this.addRule({
            id: 'lambda-over-provisioned-functions',
            name: 'Lambda Over-provisioned Functions',
            description: 'Identify Lambda functions with excessive memory allocation',
            category: 'rightsizing',
            service: 'lambda',
            resourceType: 'function',
            enabled: true,
            potentialSavings: 'medium',
            check: this.checkOverProvisionedLambdaFunctions.bind(this),
        });
        this.addRule({
            id: 'lambda-unused-functions',
            name: 'Lambda Unused Functions',
            description: 'Identify Lambda functions that are not being invoked',
            category: 'unused-resources',
            service: 'lambda',
            resourceType: 'function',
            enabled: true,
            potentialSavings: 'low',
            check: this.checkUnusedLambdaFunctions.bind(this),
        });
        // CloudWatch Cost Optimization Rules
        this.addRule({
            id: 'cloudwatch-unused-log-groups',
            name: 'CloudWatch Unused Log Groups',
            description: 'Identify CloudWatch log groups with no recent activity',
            category: 'unused-resources',
            service: 'cloudwatch',
            resourceType: 'log-group',
            enabled: true,
            potentialSavings: 'low',
            check: this.checkUnusedLogGroups.bind(this),
        });
        this.addRule({
            id: 'cloudwatch-log-retention-optimization',
            name: 'CloudWatch Log Retention Optimization',
            description: 'Identify opportunities to optimize log retention periods',
            category: 'storage-optimization',
            service: 'cloudwatch',
            resourceType: 'log-group',
            enabled: true,
            potentialSavings: 'medium',
            check: this.checkLogRetentionOptimization.bind(this),
        });
        // Load Balancer Cost Optimization Rules
        this.addRule({
            id: 'elb-unused-load-balancers',
            name: 'ELB Unused Load Balancers',
            description: 'Identify load balancers with no active targets',
            category: 'unused-resources',
            service: 'elbv2',
            resourceType: 'load-balancer',
            enabled: true,
            potentialSavings: 'medium',
            check: this.checkUnusedLoadBalancers.bind(this),
        });
    }
    addRule(rule) {
        this.rules.set(rule.id, rule);
    }
    async executeAssessment(task) {
        const startTime = Date.now();
        const opportunities = [];
        const recommendations = [];
        try {
            // Create cost context
            const context = {
                accountId: task.accountId,
                region: task.region || 'us-east-1',
                timeRange: {
                    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
                    end: new Date(),
                },
                usagePatterns: new Map(),
                costData: {},
                reservedInstances: [],
                savingsPlans: [],
            };
            // Get cost and usage data
            await this.enrichCostContext(context);
            // Execute cost optimization rules
            for (const rule of this.rules.values()) {
                if (!rule.enabled)
                    continue;
                // Check if rule applies to requested services
                if (task.services && !task.services.includes(rule.service))
                    continue;
                try {
                    const ruleOpportunities = await this.executeRule(rule, context);
                    opportunities.push(...ruleOpportunities);
                }
                catch (error) {
                    console.error(`Error executing cost rule ${rule.id}:`, error);
                }
            }
            // Generate recommendations based on opportunities
            const costRecommendations = this.generateCostRecommendations(opportunities);
            recommendations.push(...costRecommendations);
            // Calculate cost metrics
            const metrics = this.calculateCostMetrics(opportunities, context);
            const result = {
                taskId: task.id,
                accountId: task.accountId,
                type: 'cost',
                status: 'completed',
                findings: opportunities.map(opp => ({
                    id: opp.id,
                    type: 'cost',
                    severity: this.mapSavingsPotentialToSeverity(opp.savingsPotential),
                    title: opp.title,
                    description: opp.description,
                    resource: opp.resource,
                    region: opp.region,
                    service: opp.service,
                    category: opp.category,
                    remediation: opp.remediation,
                    metadata: {
                        ...opp.metadata,
                        estimatedMonthlySavings: opp.estimatedMonthlySavings,
                        estimatedAnnualSavings: opp.estimatedAnnualSavings,
                        currentMonthlyCost: opp.currentMonthlyCost,
                        savingsPotential: opp.savingsPotential,
                    },
                })),
                recommendations,
                summary: {
                    totalFindings: opportunities.length,
                    criticalFindings: opportunities.filter(opp => opp.savingsPotential === 'high').length,
                    highFindings: opportunities.filter(opp => opp.savingsPotential === 'medium').length,
                    mediumFindings: opportunities.filter(opp => opp.savingsPotential === 'low').length,
                    lowFindings: 0,
                    totalPotentialSavings: opportunities.reduce((sum, opp) => sum + opp.estimatedMonthlySavings, 0),
                    totalCurrentCost: opportunities.reduce((sum, opp) => sum + opp.currentMonthlyCost, 0),
                },
                metadata: {
                    executionTime: Date.now() - startTime,
                    rulesExecuted: Array.from(this.rules.keys()).filter(ruleId => this.rules.get(ruleId)?.enabled),
                    timeRange: context.timeRange,
                    costMetrics: metrics,
                },
                timestamp: new Date(),
            };
            return result;
        }
        catch (error) {
            return {
                taskId: task.id,
                accountId: task.accountId,
                type: 'cost',
                status: 'failed',
                findings: [],
                recommendations: [],
                summary: {
                    totalFindings: 0,
                    criticalFindings: 0,
                    highFindings: 0,
                    mediumFindings: 0,
                    lowFindings: 0,
                },
                error: error instanceof Error ? error.message : String(error),
                timestamp: new Date(),
            };
        }
    }
    async enrichCostContext(context) {
        try {
            // Get cost and usage data from Cost Explorer
            const costClient = this.connector.getClient(context.accountId, 'costexplorer', 'us-east-1');
            if (costClient) {
                // Implementation would fetch actual cost data
                context.costData = await this.getCostAndUsageData(costClient, context.timeRange);
            }
            // Get Reserved Instances data
            const ec2Client = this.connector.getClient(context.accountId, 'ec2', context.region);
            if (ec2Client) {
                context.reservedInstances = await this.getReservedInstancesData(ec2Client);
            }
            // Get usage patterns for resources
            context.usagePatterns = await this.getUsagePatterns(context);
        }
        catch (error) {
            console.error('Error enriching cost context:', error);
        }
    }
    async getCostAndUsageData(costClient, timeRange) {
        // Implementation would use Cost Explorer API to get actual cost data
        return {
            totalCost: 1000, // Placeholder
            costByService: {},
            costByRegion: {},
        };
    }
    async getReservedInstancesData(ec2Client) {
        // Implementation would fetch Reserved Instances data
        return [];
    }
    async getUsagePatterns(context) {
        // Implementation would analyze CloudWatch metrics to determine usage patterns
        return new Map();
    }
    async executeRule(rule, context) {
        // Get resources for this rule
        const inventories = await this.connector.scanAccount(context.accountId, {
            regions: [context.region],
            services: [rule.service],
            resourceTypes: rule.resourceType ? [rule.resourceType] : undefined,
        });
        const opportunities = [];
        for (const inventory of inventories) {
            for (const resource of inventory.resources) {
                if (rule.resourceType && resource.type !== rule.resourceType)
                    continue;
                try {
                    const resourceOpportunities = await rule.check(resource, context);
                    opportunities.push(...resourceOpportunities);
                }
                catch (error) {
                    console.error(`Error checking resource ${resource.id} with cost rule ${rule.id}:`, error);
                }
            }
        }
        return opportunities;
    }
    // Cost Rule Implementations
    async checkUnderutilizedEC2Instances(resource, context) {
        const opportunities = [];
        if (resource.type !== 'instance' || resource.state !== 'running')
            return opportunities;
        // Get CloudWatch metrics for CPU utilization
        const utilizationData = await this.getResourceUtilization(resource.id, 'ec2', context);
        if (utilizationData && utilizationData.utilizationMetrics.cpu && utilizationData.utilizationMetrics.cpu < 10) {
            const currentCost = this.estimateEC2InstanceCost(resource.metadata.instanceType);
            const recommendedInstanceType = this.recommendSmallerInstanceType(resource.metadata.instanceType);
            const newCost = this.estimateEC2InstanceCost(recommendedInstanceType);
            opportunities.push({
                id: `${resource.id}-underutilized`,
                title: 'Underutilized EC2 Instance',
                description: `This EC2 instance has low CPU utilization (${utilizationData.utilizationMetrics.cpu.toFixed(1)}%) and can be rightsized`,
                category: 'rightsizing',
                service: 'ec2',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                    arn: resource.metadata?.arn,
                },
                region: context.region,
                currentMonthlyCost: currentCost,
                estimatedMonthlySavings: currentCost - newCost,
                estimatedAnnualSavings: (currentCost - newCost) * 12,
                savingsPotential: 'high',
                confidence: 'high',
                remediation: {
                    description: `Rightsize instance from ${resource.metadata.instanceType} to ${recommendedInstanceType}`,
                    steps: [
                        'Stop the EC2 instance',
                        `Change instance type to ${recommendedInstanceType}`,
                        'Start the instance and monitor performance',
                    ],
                    automationAvailable: true,
                },
                metadata: {
                    ruleId: 'ec2-underutilized-instances',
                    currentInstanceType: resource.metadata.instanceType,
                    recommendedInstanceType,
                    avgCpuUtilization: utilizationData.utilizationMetrics.cpu,
                    timeRange: context.timeRange,
                },
            });
        }
        return opportunities;
    }
    async checkStoppedEC2Instances(resource, context) {
        const opportunities = [];
        if (resource.type !== 'instance' || resource.state !== 'stopped')
            return opportunities;
        // Check how long the instance has been stopped
        const stoppedDuration = this.getInstanceStoppedDuration(resource);
        if (stoppedDuration > 7) { // Stopped for more than 7 days
            const monthlyCost = this.estimateStoppedInstanceCost(resource.metadata.instanceType);
            opportunities.push({
                id: `${resource.id}-stopped-instance`,
                title: 'Long-term Stopped EC2 Instance',
                description: `This EC2 instance has been stopped for ${stoppedDuration} days but is still incurring EBS storage costs`,
                category: 'unused-resources',
                service: 'ec2',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                    arn: resource.metadata?.arn,
                },
                region: context.region,
                currentMonthlyCost: monthlyCost,
                estimatedMonthlySavings: monthlyCost,
                estimatedAnnualSavings: monthlyCost * 12,
                savingsPotential: 'medium',
                confidence: 'high',
                remediation: {
                    description: 'Terminate the instance if no longer needed, or create an AMI and terminate',
                    steps: [
                        'Verify the instance is no longer needed',
                        'Create an AMI if you need to preserve the configuration',
                        'Terminate the instance to stop all charges',
                    ],
                    automationAvailable: false,
                },
                metadata: {
                    ruleId: 'ec2-stopped-instances',
                    stoppedDuration,
                    instanceType: resource.metadata.instanceType,
                },
            });
        }
        return opportunities;
    }
    async checkUnattachedEBSVolumes(resource, context) {
        const opportunities = [];
        if (resource.type !== 'volume' || resource.state !== 'available')
            return opportunities;
        const monthlyCost = this.estimateEBSVolumeCost(resource.metadata.size, resource.metadata.volumeType);
        opportunities.push({
            id: `${resource.id}-unattached-volume`,
            title: 'Unattached EBS Volume',
            description: 'This EBS volume is not attached to any instance and is incurring unnecessary costs',
            category: 'unused-resources',
            service: 'ec2',
            resource: {
                id: resource.id,
                type: resource.type,
                name: resource.name,
            },
            region: context.region,
            currentMonthlyCost: monthlyCost,
            estimatedMonthlySavings: monthlyCost,
            estimatedAnnualSavings: monthlyCost * 12,
            savingsPotential: 'medium',
            confidence: 'high',
            remediation: {
                description: 'Create a snapshot and delete the volume if not needed',
                steps: [
                    'Create a snapshot of the volume for backup',
                    'Verify the volume is not needed',
                    'Delete the volume to stop charges',
                ],
                automationAvailable: true,
            },
            metadata: {
                ruleId: 'ec2-unattached-volumes',
                volumeSize: resource.metadata.size,
                volumeType: resource.metadata.volumeType,
            },
        });
        return opportunities;
    }
    async checkOldEBSSnapshots(resource, context) {
        const opportunities = [];
        if (resource.type !== 'snapshot')
            return opportunities;
        const snapshotAge = this.getSnapshotAge(resource);
        if (snapshotAge > 90) { // Older than 90 days
            const monthlyCost = this.estimateSnapshotCost(resource.metadata.volumeSize);
            opportunities.push({
                id: `${resource.id}-old-snapshot`,
                title: 'Old EBS Snapshot',
                description: `This EBS snapshot is ${snapshotAge} days old and may no longer be needed`,
                category: 'storage-optimization',
                service: 'ec2',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                },
                region: context.region,
                currentMonthlyCost: monthlyCost,
                estimatedMonthlySavings: monthlyCost,
                estimatedAnnualSavings: monthlyCost * 12,
                savingsPotential: 'low',
                confidence: 'medium',
                remediation: {
                    description: 'Review and delete old snapshots that are no longer needed',
                    steps: [
                        'Review the snapshot and its purpose',
                        'Verify it\'s not needed for compliance or backup requirements',
                        'Delete the snapshot if not needed',
                    ],
                    automationAvailable: false,
                },
                metadata: {
                    ruleId: 'ec2-old-snapshots',
                    snapshotAge,
                    volumeSize: resource.metadata.volumeSize,
                },
            });
        }
        return opportunities;
    }
    async checkReservedInstanceOpportunities(resource, context) {
        const opportunities = [];
        if (resource.type !== 'instance' || resource.state !== 'running')
            return opportunities;
        // Check if this instance type would benefit from Reserved Instance pricing
        const instanceType = resource.metadata.instanceType;
        const onDemandCost = this.estimateEC2InstanceCost(instanceType);
        const reservedInstanceCost = this.estimateReservedInstanceCost(instanceType, '1year', 'no-upfront');
        if (onDemandCost > reservedInstanceCost) {
            const monthlySavings = onDemandCost - reservedInstanceCost;
            opportunities.push({
                id: `${resource.id}-reserved-instance-opportunity`,
                title: 'Reserved Instance Opportunity',
                description: `This ${instanceType} instance could benefit from Reserved Instance pricing`,
                category: 'reserved-instances',
                service: 'ec2',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                    arn: resource.metadata?.arn,
                },
                region: context.region,
                currentMonthlyCost: onDemandCost,
                estimatedMonthlySavings: monthlySavings,
                estimatedAnnualSavings: monthlySavings * 12,
                savingsPotential: 'high',
                confidence: 'high',
                remediation: {
                    description: 'Purchase Reserved Instance for consistent workloads',
                    steps: [
                        'Analyze usage patterns to confirm consistent usage',
                        'Purchase 1-year Reserved Instance with no upfront payment',
                        'Monitor savings and consider 3-year terms for additional savings',
                    ],
                    automationAvailable: false,
                },
                metadata: {
                    ruleId: 'ec2-reserved-instance-opportunities',
                    instanceType,
                    onDemandCost,
                    reservedInstanceCost,
                    recommendedTerm: '1year',
                    recommendedPayment: 'no-upfront',
                },
            });
        }
        return opportunities;
    }
    async checkUnderutilizedRDSInstances(resource, context) {
        const opportunities = [];
        if (resource.type !== 'db-instance')
            return opportunities;
        const utilizationData = await this.getResourceUtilization(resource.id, 'rds', context);
        if (utilizationData && utilizationData.utilizationMetrics.cpu && utilizationData.utilizationMetrics.cpu < 20) {
            const currentCost = this.estimateRDSInstanceCost(resource.metadata.instanceClass);
            const recommendedInstanceClass = this.recommendSmallerRDSInstanceClass(resource.metadata.instanceClass);
            const newCost = this.estimateRDSInstanceCost(recommendedInstanceClass);
            opportunities.push({
                id: `${resource.id}-underutilized-rds`,
                title: 'Underutilized RDS Instance',
                description: `This RDS instance has low CPU utilization (${utilizationData.utilizationMetrics.cpu.toFixed(1)}%) and can be rightsized`,
                category: 'rightsizing',
                service: 'rds',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                },
                region: context.region,
                currentMonthlyCost: currentCost,
                estimatedMonthlySavings: currentCost - newCost,
                estimatedAnnualSavings: (currentCost - newCost) * 12,
                savingsPotential: 'high',
                confidence: 'high',
                remediation: {
                    description: `Rightsize RDS instance from ${resource.metadata.instanceClass} to ${recommendedInstanceClass}`,
                    steps: [
                        'Create a snapshot of the database',
                        'Schedule maintenance window for the modification',
                        `Modify instance class to ${recommendedInstanceClass}`,
                        'Monitor performance after the change',
                    ],
                    automationAvailable: true,
                },
                metadata: {
                    ruleId: 'rds-underutilized-instances',
                    currentInstanceClass: resource.metadata.instanceClass,
                    recommendedInstanceClass,
                    avgCpuUtilization: utilizationData.utilizationMetrics.cpu,
                    engine: resource.metadata.engine,
                },
            });
        }
        return opportunities;
    }
    async checkIdleRDSInstances(resource, context) {
        const opportunities = [];
        if (resource.type !== 'db-instance')
            return opportunities;
        // Check database connections metric
        const connectionMetrics = await this.getRDSConnectionMetrics(resource.id, context);
        if (connectionMetrics && connectionMetrics.maxConnections === 0) {
            const monthlyCost = this.estimateRDSInstanceCost(resource.metadata.instanceClass);
            opportunities.push({
                id: `${resource.id}-idle-rds`,
                title: 'Idle RDS Instance',
                description: 'This RDS instance has no active connections and may not be needed',
                category: 'unused-resources',
                service: 'rds',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                },
                region: context.region,
                currentMonthlyCost: monthlyCost,
                estimatedMonthlySavings: monthlyCost,
                estimatedAnnualSavings: monthlyCost * 12,
                savingsPotential: 'high',
                confidence: 'medium',
                remediation: {
                    description: 'Review if the database is still needed and consider deletion',
                    steps: [
                        'Verify the database is not being used by applications',
                        'Create a final snapshot for backup',
                        'Delete the RDS instance if not needed',
                    ],
                    automationAvailable: false,
                },
                metadata: {
                    ruleId: 'rds-idle-instances',
                    instanceClass: resource.metadata.instanceClass,
                    engine: resource.metadata.engine,
                    maxConnections: connectionMetrics.maxConnections,
                },
            });
        }
        return opportunities;
    }
    async checkS3StorageClassOptimization(resource, context) {
        // Implementation would analyze S3 object access patterns and recommend storage class transitions
        return [];
    }
    async checkIncompleteMultipartUploads(resource, context) {
        // Implementation would check for incomplete multipart uploads
        return [];
    }
    async checkOverProvisionedLambdaFunctions(resource, context) {
        // Implementation would analyze Lambda function memory usage and duration
        return [];
    }
    async checkUnusedLambdaFunctions(resource, context) {
        // Implementation would check Lambda invocation metrics
        return [];
    }
    async checkUnusedLogGroups(resource, context) {
        // Implementation would check CloudWatch log group activity
        return [];
    }
    async checkLogRetentionOptimization(resource, context) {
        // Implementation would analyze log retention settings
        return [];
    }
    async checkUnusedLoadBalancers(resource, context) {
        // Implementation would check load balancer target health and traffic
        return [];
    }
    // Helper methods for cost calculations and recommendations
    estimateEC2InstanceCost(instanceType) {
        // Simplified cost estimation - in reality, this would use AWS Pricing API
        const costMap = {
            't2.micro': 8.5,
            't2.small': 17,
            't2.medium': 34,
            't3.micro': 7.5,
            't3.small': 15,
            't3.medium': 30,
            'm5.large': 70,
            'm5.xlarge': 140,
            'c5.large': 62,
            'c5.xlarge': 124,
        };
        return costMap[instanceType] || 50; // Default estimate
    }
    estimateRDSInstanceCost(instanceClass) {
        // Simplified RDS cost estimation
        const costMap = {
            'db.t3.micro': 15,
            'db.t3.small': 30,
            'db.t3.medium': 60,
            'db.m5.large': 120,
            'db.m5.xlarge': 240,
        };
        return costMap[instanceClass] || 80; // Default estimate
    }
    estimateEBSVolumeCost(sizeGB, volumeType) {
        const pricePerGB = {
            'gp2': 0.10,
            'gp3': 0.08,
            'io1': 0.125,
            'io2': 0.125,
            'st1': 0.045,
            'sc1': 0.025,
        };
        return sizeGB * (pricePerGB[volumeType] || 0.10);
    }
    estimateSnapshotCost(sizeGB) {
        return sizeGB * 0.05; // $0.05 per GB per month
    }
    estimateStoppedInstanceCost(instanceType) {
        // Stopped instances only pay for EBS storage
        return 10; // Simplified estimate
    }
    estimateReservedInstanceCost(instanceType, term, payment) {
        const onDemandCost = this.estimateEC2InstanceCost(instanceType);
        const discount = term === '1year' ? 0.25 : 0.40; // 25% for 1-year, 40% for 3-year
        return onDemandCost * (1 - discount);
    }
    recommendSmallerInstanceType(currentType) {
        const downsizeMap = {
            't2.medium': 't2.small',
            't2.small': 't2.micro',
            't3.medium': 't3.small',
            't3.small': 't3.micro',
            'm5.xlarge': 'm5.large',
            'c5.xlarge': 'c5.large',
        };
        return downsizeMap[currentType] || currentType;
    }
    recommendSmallerRDSInstanceClass(currentClass) {
        const downsizeMap = {
            'db.t3.medium': 'db.t3.small',
            'db.t3.small': 'db.t3.micro',
            'db.m5.xlarge': 'db.m5.large',
        };
        return downsizeMap[currentClass] || currentClass;
    }
    async getResourceUtilization(resourceId, service, context) {
        // Implementation would fetch CloudWatch metrics
        // For now, return mock data
        return {
            resourceId,
            resourceType: 'instance',
            service,
            utilizationMetrics: {
                cpu: Math.random() * 100, // Mock CPU utilization
                memory: Math.random() * 100,
                network: Math.random() * 100,
            },
            timeRange: context.timeRange,
            recommendations: [],
        };
    }
    async getRDSConnectionMetrics(instanceId, context) {
        // Implementation would fetch RDS connection metrics from CloudWatch
        return {
            maxConnections: Math.floor(Math.random() * 10), // Mock data
        };
    }
    getInstanceStoppedDuration(resource) {
        // Implementation would calculate how long the instance has been stopped
        return Math.floor(Math.random() * 30); // Mock: 0-30 days
    }
    getSnapshotAge(resource) {
        // Implementation would calculate snapshot age
        return Math.floor(Math.random() * 365); // Mock: 0-365 days
    }
    mapSavingsPotentialToSeverity(potential) {
        switch (potential) {
            case 'high': return 'critical';
            case 'medium': return 'high';
            case 'low': return 'medium';
            default: return 'low';
        }
    }
    generateCostRecommendations(opportunities) {
        const recommendations = [];
        // Group opportunities by category
        const opportunitiesByCategory = opportunities.reduce((acc, opp) => {
            if (!acc[opp.category]) {
                acc[opp.category] = [];
            }
            acc[opp.category].push(opp);
            return acc;
        }, {});
        for (const [category, categoryOpportunities] of Object.entries(opportunitiesByCategory)) {
            const totalSavings = categoryOpportunities.reduce((sum, opp) => sum + opp.estimatedMonthlySavings, 0);
            const highSavingsCount = categoryOpportunities.filter(opp => opp.savingsPotential === 'high').length;
            if (totalSavings > 100 || highSavingsCount > 0) {
                recommendations.push({
                    id: `cost-${category}-optimization`,
                    type: 'cost',
                    priority: totalSavings > 500 ? 'high' : 'medium',
                    title: `Optimize ${category} costs`,
                    description: `Found ${categoryOpportunities.length} ${category} optimization opportunities with potential monthly savings of $${totalSavings.toFixed(2)}`,
                    impact: `Potential monthly savings: $${totalSavings.toFixed(2)} (Annual: $${(totalSavings * 12).toFixed(2)})`,
                    effort: 'medium',
                    category: 'cost',
                    tags: [category, 'cost-optimization'],
                    relatedFindings: categoryOpportunities.map(opp => opp.id),
                });
            }
        }
        return recommendations;
    }
    calculateCostMetrics(opportunities, context) {
        const totalPotentialSavings = opportunities.reduce((sum, opp) => sum + opp.estimatedMonthlySavings, 0);
        const totalCurrentCost = opportunities.reduce((sum, opp) => sum + opp.currentMonthlyCost, 0);
        return {
            totalCurrentCost,
            totalPotentialSavings,
            savingsPercentage: totalCurrentCost > 0 ? (totalPotentialSavings / totalCurrentCost) * 100 : 0,
            opportunitiesByCategory: opportunities.reduce((acc, opp) => {
                if (!acc[opp.category]) {
                    acc[opp.category] = 0;
                }
                acc[opp.category] += opp.estimatedMonthlySavings;
                return acc;
            }, {}),
            topOpportunities: opportunities
                .sort((a, b) => b.estimatedMonthlySavings - a.estimatedMonthlySavings)
                .slice(0, 10),
        };
    }
    getCostRules() {
        return Array.from(this.rules.values());
    }
    enableRule(ruleId) {
        const rule = this.rules.get(ruleId);
        if (rule) {
            rule.enabled = true;
            return true;
        }
        return false;
    }
    disableRule(ruleId) {
        const rule = this.rules.get(ruleId);
        if (rule) {
            rule.enabled = false;
            return true;
        }
        return false;
    }
    async getCostAnalysis(accountId, timeRange) {
        const defaultTimeRange = {
            start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            end: new Date(),
        };
        const context = {
            accountId,
            region: 'us-east-1',
            timeRange: timeRange || defaultTimeRange,
            usagePatterns: new Map(),
            costData: {},
            reservedInstances: [],
            savingsPlans: [],
        };
        await this.enrichCostContext(context);
        // Execute all cost rules to get optimization opportunities
        const opportunities = [];
        for (const rule of this.rules.values()) {
            if (rule.enabled) {
                try {
                    const ruleOpportunities = await this.executeRule(rule, context);
                    opportunities.push(...ruleOpportunities);
                }
                catch (error) {
                    console.error(`Error executing cost rule ${rule.id}:`, error);
                }
            }
        }
        return {
            totalCost: context.costData.totalCost || 0,
            costByService: context.costData.costByService || {},
            costByRegion: context.costData.costByRegion || {},
            costTrends: [], // Would be populated from historical data
            optimizationOpportunities: opportunities,
            potentialSavings: opportunities.reduce((sum, opp) => sum + opp.estimatedMonthlySavings, 0),
            utilizationAnalysis: [], // Would be populated with detailed utilization data
        };
    }
}
exports.CostAgent = CostAgent;
//# sourceMappingURL=cost-agent.js.map