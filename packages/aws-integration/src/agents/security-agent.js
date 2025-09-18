"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityAgent = void 0;
class SecurityAgent {
    connector;
    rules = new Map();
    complianceFrameworks = [];
    constructor(connector) {
        this.connector = connector;
        this.initializeSecurityRules();
        this.initializeComplianceFrameworks();
    }
    initializeComplianceFrameworks() {
        this.complianceFrameworks = [
            {
                id: 'aws-foundational-security-standard',
                name: 'AWS Foundational Security Standard',
                version: '1.0.0',
                description: 'AWS security best practices and foundational security controls',
                controls: [],
                enabled: true,
            },
            {
                id: 'cis-aws-foundations-benchmark',
                name: 'CIS AWS Foundations Benchmark',
                version: '1.4.0',
                description: 'Center for Internet Security AWS security configuration guidelines',
                controls: [],
                enabled: true,
            },
            {
                id: 'pci-dss',
                name: 'PCI DSS',
                version: '3.2.1',
                description: 'Payment Card Industry Data Security Standard',
                controls: [],
                enabled: false,
            },
            {
                id: 'hipaa',
                name: 'HIPAA',
                version: '2013',
                description: 'Health Insurance Portability and Accountability Act',
                controls: [],
                enabled: false,
            },
            {
                id: 'sox',
                name: 'SOX',
                version: '2002',
                description: 'Sarbanes-Oxley Act',
                controls: [],
                enabled: false,
            },
        ];
    }
    initializeSecurityRules() {
        // EC2 Security Rules
        this.addRule({
            id: 'ec2-security-groups-unrestricted-ssh',
            name: 'EC2 Security Groups - Unrestricted SSH Access',
            description: 'Security groups should not allow unrestricted access on port 22 (SSH)',
            severity: 'high',
            category: 'network',
            service: 'ec2',
            resourceType: 'security-group',
            complianceFrameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
            enabled: true,
            check: this.checkUnrestrictedSSH.bind(this),
        });
        this.addRule({
            id: 'ec2-security-groups-unrestricted-rdp',
            name: 'EC2 Security Groups - Unrestricted RDP Access',
            description: 'Security groups should not allow unrestricted access on port 3389 (RDP)',
            severity: 'high',
            category: 'network',
            service: 'ec2',
            resourceType: 'security-group',
            complianceFrameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
            enabled: true,
            check: this.checkUnrestrictedRDP.bind(this),
        });
        this.addRule({
            id: 'ec2-instances-imdsv2-required',
            name: 'EC2 Instances - IMDSv2 Required',
            description: 'EC2 instances should require IMDSv2 for metadata service',
            severity: 'medium',
            category: 'configuration',
            service: 'ec2',
            resourceType: 'instance',
            complianceFrameworks: ['aws-foundational-security-standard'],
            enabled: true,
            check: this.checkIMDSv2Required.bind(this),
        });
        this.addRule({
            id: 'ec2-instances-public-ip',
            name: 'EC2 Instances - Public IP Assignment',
            description: 'EC2 instances should not have public IP addresses unless required',
            severity: 'medium',
            category: 'network',
            service: 'ec2',
            resourceType: 'instance',
            complianceFrameworks: ['aws-foundational-security-standard'],
            enabled: true,
            check: this.checkPublicIPAssignment.bind(this),
        });
        // S3 Security Rules
        this.addRule({
            id: 's3-bucket-public-access-prohibited',
            name: 'S3 Bucket - Public Access Prohibited',
            description: 'S3 buckets should prohibit public access',
            severity: 'critical',
            category: 'access-control',
            service: 's3',
            resourceType: 'bucket',
            complianceFrameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
            enabled: true,
            check: this.checkS3PublicAccess.bind(this),
        });
        this.addRule({
            id: 's3-bucket-ssl-requests-only',
            name: 'S3 Bucket - SSL Requests Only',
            description: 'S3 buckets should require SSL requests',
            severity: 'medium',
            category: 'encryption',
            service: 's3',
            resourceType: 'bucket',
            complianceFrameworks: ['aws-foundational-security-standard'],
            enabled: true,
            check: this.checkS3SSLRequestsOnly.bind(this),
        });
        this.addRule({
            id: 's3-bucket-server-side-encryption',
            name: 'S3 Bucket - Server Side Encryption',
            description: 'S3 buckets should have server-side encryption enabled',
            severity: 'high',
            category: 'encryption',
            service: 's3',
            resourceType: 'bucket',
            complianceFrameworks: ['aws-foundational-security-standard', 'pci-dss', 'hipaa'],
            enabled: true,
            check: this.checkS3ServerSideEncryption.bind(this),
        });
        // RDS Security Rules
        this.addRule({
            id: 'rds-instance-encryption-enabled',
            name: 'RDS Instance - Encryption Enabled',
            description: 'RDS instances should have encryption enabled',
            severity: 'high',
            category: 'encryption',
            service: 'rds',
            resourceType: 'db-instance',
            complianceFrameworks: ['aws-foundational-security-standard', 'pci-dss', 'hipaa'],
            enabled: true,
            check: this.checkRDSEncryption.bind(this),
        });
        this.addRule({
            id: 'rds-instance-public-access',
            name: 'RDS Instance - Public Access',
            description: 'RDS instances should not be publicly accessible',
            severity: 'critical',
            category: 'network',
            service: 'rds',
            resourceType: 'db-instance',
            complianceFrameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
            enabled: true,
            check: this.checkRDSPublicAccess.bind(this),
        });
        // IAM Security Rules
        this.addRule({
            id: 'iam-root-access-key-check',
            name: 'IAM Root Access Key Check',
            description: 'Root account should not have access keys',
            severity: 'critical',
            category: 'access-control',
            service: 'iam',
            resourceType: 'user',
            complianceFrameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
            enabled: true,
            check: this.checkRootAccessKeys.bind(this),
        });
        this.addRule({
            id: 'iam-password-policy',
            name: 'IAM Password Policy',
            description: 'IAM password policy should meet security requirements',
            severity: 'medium',
            category: 'access-control',
            service: 'iam',
            complianceFrameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
            enabled: true,
            check: this.checkPasswordPolicy.bind(this),
        });
        // CloudTrail Security Rules
        this.addRule({
            id: 'cloudtrail-enabled',
            name: 'CloudTrail Enabled',
            description: 'CloudTrail should be enabled in all regions',
            severity: 'high',
            category: 'logging',
            service: 'cloudtrail',
            complianceFrameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
            enabled: true,
            check: this.checkCloudTrailEnabled.bind(this),
        });
        // Add more rules as needed...
    }
    addRule(rule) {
        this.rules.set(rule.id, rule);
    }
    async executeAssessment(task) {
        const startTime = Date.now();
        const findings = [];
        const recommendations = [];
        try {
            // Get threat intelligence
            const threatIntelligence = await this.getThreatIntelligence();
            // Create security context
            const context = {
                accountId: task.accountId,
                region: task.region || 'us-east-1',
                complianceRequirements: task.parameters?.complianceFrameworks || ['aws-foundational-security-standard'],
                threatIntelligence,
            };
            // Scan resources for each enabled rule
            for (const rule of this.rules.values()) {
                if (!rule.enabled)
                    continue;
                // Check if rule applies to requested services
                if (task.services && !task.services.includes(rule.service))
                    continue;
                try {
                    const ruleFindings = await this.executeRule(rule, context);
                    findings.push(...ruleFindings);
                }
                catch (error) {
                    console.error(`Error executing rule ${rule.id}:`, error);
                }
            }
            // Generate recommendations based on findings
            const ruleRecommendations = this.generateRecommendations(findings);
            recommendations.push(...ruleRecommendations);
            // Calculate security metrics
            const metrics = this.calculateSecurityMetrics(findings);
            const result = {
                taskId: task.id,
                accountId: task.accountId,
                type: 'security',
                status: 'completed',
                findings: findings.map(f => ({
                    id: f.id,
                    type: 'security',
                    severity: f.severity,
                    title: f.title,
                    description: f.description,
                    resource: f.resource,
                    region: f.region,
                    service: f.service,
                    category: f.category,
                    compliance: f.compliance,
                    remediation: f.remediation,
                    metadata: f.metadata,
                })),
                recommendations,
                summary: {
                    totalFindings: findings.length,
                    criticalFindings: findings.filter(f => f.severity === 'critical').length,
                    highFindings: findings.filter(f => f.severity === 'high').length,
                    mediumFindings: findings.filter(f => f.severity === 'medium').length,
                    lowFindings: findings.filter(f => f.severity === 'low').length,
                    securityScore: metrics.securityScore,
                    complianceScore: metrics.complianceScore,
                },
                metadata: {
                    executionTime: Date.now() - startTime,
                    rulesExecuted: Array.from(this.rules.keys()).filter(ruleId => this.rules.get(ruleId)?.enabled),
                    complianceFrameworks: context.complianceRequirements,
                    threatIntelligenceVersion: threatIntelligence.version,
                },
                timestamp: new Date(),
            };
            return result;
        }
        catch (error) {
            return {
                taskId: task.id,
                accountId: task.accountId,
                type: 'security',
                status: 'failed',
                findings: [],
                recommendations: [],
                summary: {
                    totalFindings: 0,
                    criticalFindings: 0,
                    highFindings: 0,
                    mediumFindings: 0,
                    lowFindings: 0,
                    securityScore: 0,
                    complianceScore: 0,
                },
                error: error instanceof Error ? error.message : String(error),
                timestamp: new Date(),
            };
        }
    }
    async executeRule(rule, context) {
        // Get resources for this rule
        const inventories = await this.connector.scanAccount(context.accountId, {
            regions: [context.region],
            services: [rule.service],
            resourceTypes: rule.resourceType ? [rule.resourceType] : undefined,
        });
        const findings = [];
        for (const inventory of inventories) {
            for (const resource of inventory.resources) {
                if (rule.resourceType && resource.type !== rule.resourceType)
                    continue;
                try {
                    const resourceFindings = await rule.check(resource, context);
                    findings.push(...resourceFindings);
                }
                catch (error) {
                    console.error(`Error checking resource ${resource.id} with rule ${rule.id}:`, error);
                }
            }
        }
        return findings;
    }
    // Security Rule Implementations
    async checkUnrestrictedSSH(resource, context) {
        const findings = [];
        if (resource.type !== 'security-group')
            return findings;
        const securityGroup = resource.metadata;
        const ingressRules = securityGroup.ipPermissions || [];
        for (const rule of ingressRules) {
            if (rule.fromPort === 22 || rule.toPort === 22) {
                const hasUnrestrictedAccess = rule.ipRanges?.some((range) => range.cidrIp === '0.0.0.0/0') || rule.ipv6Ranges?.some((range) => range.cidrIpv6 === '::/0');
                if (hasUnrestrictedAccess) {
                    findings.push({
                        id: `${resource.id}-unrestricted-ssh`,
                        title: 'Security Group allows unrestricted SSH access',
                        description: 'This security group allows SSH access (port 22) from any IP address (0.0.0.0/0)',
                        severity: 'high',
                        category: 'network',
                        service: 'ec2',
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            name: resource.name,
                            arn: resource.metadata?.arn,
                        },
                        region: context.region,
                        compliance: {
                            frameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
                            controls: ['EC2.19', 'CIS-4.1'],
                        },
                        remediation: {
                            description: 'Restrict SSH access to specific IP ranges or use AWS Systems Manager Session Manager',
                            steps: [
                                'Identify the specific IP ranges that need SSH access',
                                'Update the security group to allow SSH only from those IP ranges',
                                'Consider using AWS Systems Manager Session Manager for secure shell access',
                            ],
                            automationAvailable: true,
                        },
                        metadata: {
                            ruleId: 'ec2-security-groups-unrestricted-ssh',
                            port: 22,
                            protocol: 'tcp',
                        },
                    });
                }
            }
        }
        return findings;
    }
    async checkUnrestrictedRDP(resource, context) {
        const findings = [];
        if (resource.type !== 'security-group')
            return findings;
        const securityGroup = resource.metadata;
        const ingressRules = securityGroup.ipPermissions || [];
        for (const rule of ingressRules) {
            if (rule.fromPort === 3389 || rule.toPort === 3389) {
                const hasUnrestrictedAccess = rule.ipRanges?.some((range) => range.cidrIp === '0.0.0.0/0') || rule.ipv6Ranges?.some((range) => range.cidrIpv6 === '::/0');
                if (hasUnrestrictedAccess) {
                    findings.push({
                        id: `${resource.id}-unrestricted-rdp`,
                        title: 'Security Group allows unrestricted RDP access',
                        description: 'This security group allows RDP access (port 3389) from any IP address (0.0.0.0/0)',
                        severity: 'high',
                        category: 'network',
                        service: 'ec2',
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            name: resource.name,
                            arn: resource.metadata?.arn,
                        },
                        region: context.region,
                        compliance: {
                            frameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
                            controls: ['EC2.19', 'CIS-4.2'],
                        },
                        remediation: {
                            description: 'Restrict RDP access to specific IP ranges or use AWS Systems Manager Session Manager',
                            steps: [
                                'Identify the specific IP ranges that need RDP access',
                                'Update the security group to allow RDP only from those IP ranges',
                                'Consider using AWS Systems Manager Session Manager for secure remote access',
                            ],
                            automationAvailable: true,
                        },
                        metadata: {
                            ruleId: 'ec2-security-groups-unrestricted-rdp',
                            port: 3389,
                            protocol: 'tcp',
                        },
                    });
                }
            }
        }
        return findings;
    }
    async checkIMDSv2Required(resource, context) {
        const findings = [];
        if (resource.type !== 'instance')
            return findings;
        const instance = resource.metadata;
        const metadataOptions = instance.metadataOptions;
        if (!metadataOptions || metadataOptions.httpTokens !== 'required') {
            findings.push({
                id: `${resource.id}-imdsv2-not-required`,
                title: 'EC2 Instance does not require IMDSv2',
                description: 'This EC2 instance does not require IMDSv2 for metadata service access',
                severity: 'medium',
                category: 'configuration',
                service: 'ec2',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                    arn: instance.arn,
                },
                region: context.region,
                compliance: {
                    frameworks: ['aws-foundational-security-standard'],
                    controls: ['EC2.8'],
                },
                remediation: {
                    description: 'Configure the instance to require IMDSv2',
                    steps: [
                        'Stop the EC2 instance',
                        'Modify the instance metadata options to require IMDSv2',
                        'Start the instance',
                    ],
                    automationAvailable: true,
                },
                metadata: {
                    ruleId: 'ec2-instances-imdsv2-required',
                    currentSetting: metadataOptions?.httpTokens || 'optional',
                },
            });
        }
        return findings;
    }
    async checkPublicIPAssignment(resource, context) {
        const findings = [];
        if (resource.type !== 'instance')
            return findings;
        const instance = resource.metadata;
        if (instance.publicIpAddress || instance.publicDnsName) {
            findings.push({
                id: `${resource.id}-public-ip-assigned`,
                title: 'EC2 Instance has public IP address',
                description: 'This EC2 instance has a public IP address assigned',
                severity: 'medium',
                category: 'network',
                service: 'ec2',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                    arn: instance.arn,
                },
                region: context.region,
                compliance: {
                    frameworks: ['aws-foundational-security-standard'],
                    controls: ['EC2.9'],
                },
                remediation: {
                    description: 'Review if public IP is necessary and consider using NAT Gateway or VPC endpoints',
                    steps: [
                        'Assess if the instance needs direct internet access',
                        'If not needed, move to private subnet and use NAT Gateway',
                        'Consider using VPC endpoints for AWS service access',
                    ],
                    automationAvailable: false,
                },
                metadata: {
                    ruleId: 'ec2-instances-public-ip',
                    publicIpAddress: instance.publicIpAddress,
                    publicDnsName: instance.publicDnsName,
                },
            });
        }
        return findings;
    }
    async checkS3PublicAccess(resource, context) {
        const findings = [];
        if (resource.type !== 'bucket')
            return findings;
        // This would require additional API calls to check bucket policies and ACLs
        // For now, we'll create a placeholder finding
        findings.push({
            id: `${resource.id}-public-access-check`,
            title: 'S3 Bucket public access requires review',
            description: 'This S3 bucket requires manual review for public access configuration',
            severity: 'medium',
            category: 'access-control',
            service: 's3',
            resource: {
                id: resource.id,
                type: resource.type,
                name: resource.name,
                arn: `arn:aws:s3:::${resource.name}`,
            },
            region: context.region,
            compliance: {
                frameworks: ['aws-foundational-security-standard'],
                controls: ['S3.1'],
            },
            remediation: {
                description: 'Review and configure S3 bucket public access settings',
                steps: [
                    'Review bucket policy for public access',
                    'Check bucket ACL settings',
                    'Enable S3 Block Public Access if appropriate',
                ],
                automationAvailable: true,
            },
            metadata: {
                ruleId: 's3-bucket-public-access-prohibited',
                requiresDetailedScan: true,
            },
        });
        return findings;
    }
    async checkS3SSLRequestsOnly(resource, context) {
        // Implementation would check bucket policy for SSL-only access
        return [];
    }
    async checkS3ServerSideEncryption(resource, context) {
        // Implementation would check bucket encryption configuration
        return [];
    }
    async checkRDSEncryption(resource, context) {
        const findings = [];
        if (resource.type !== 'db-instance')
            return findings;
        const instance = resource.metadata;
        if (!instance.encrypted) {
            findings.push({
                id: `${resource.id}-encryption-disabled`,
                title: 'RDS Instance encryption is disabled',
                description: 'This RDS instance does not have encryption enabled',
                severity: 'high',
                category: 'encryption',
                service: 'rds',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                    arn: instance.arn,
                },
                region: context.region,
                compliance: {
                    frameworks: ['aws-foundational-security-standard', 'pci-dss', 'hipaa'],
                    controls: ['RDS.3'],
                },
                remediation: {
                    description: 'Enable encryption for RDS instance',
                    steps: [
                        'Create encrypted snapshot of the instance',
                        'Restore instance from encrypted snapshot',
                        'Update application connection strings if needed',
                    ],
                    automationAvailable: false,
                },
                metadata: {
                    ruleId: 'rds-instance-encryption-enabled',
                    engine: instance.engine,
                },
            });
        }
        return findings;
    }
    async checkRDSPublicAccess(resource, context) {
        const findings = [];
        if (resource.type !== 'db-instance')
            return findings;
        const instance = resource.metadata;
        if (instance.publiclyAccessible) {
            findings.push({
                id: `${resource.id}-publicly-accessible`,
                title: 'RDS Instance is publicly accessible',
                description: 'This RDS instance is configured to be publicly accessible',
                severity: 'critical',
                category: 'network',
                service: 'rds',
                resource: {
                    id: resource.id,
                    type: resource.type,
                    name: resource.name,
                    arn: instance.arn,
                },
                region: context.region,
                compliance: {
                    frameworks: ['aws-foundational-security-standard', 'cis-aws-foundations-benchmark'],
                    controls: ['RDS.2'],
                },
                remediation: {
                    description: 'Disable public accessibility for RDS instance',
                    steps: [
                        'Modify the RDS instance to disable public accessibility',
                        'Ensure proper security group and subnet configuration',
                        'Use VPN or Direct Connect for external access if needed',
                    ],
                    automationAvailable: true,
                },
                metadata: {
                    ruleId: 'rds-instance-public-access',
                    engine: instance.engine,
                },
            });
        }
        return findings;
    }
    async checkRootAccessKeys(resource, context) {
        // Implementation would check for root account access keys
        return [];
    }
    async checkPasswordPolicy(resource, context) {
        // Implementation would check IAM password policy
        return [];
    }
    async checkCloudTrailEnabled(resource, context) {
        // Implementation would check CloudTrail configuration
        return [];
    }
    generateRecommendations(findings) {
        const recommendations = [];
        // Group findings by category and generate recommendations
        const findingsByCategory = findings.reduce((acc, finding) => {
            if (!acc[finding.category]) {
                acc[finding.category] = [];
            }
            acc[finding.category].push(finding);
            return acc;
        }, {});
        for (const [category, categoryFindings] of Object.entries(findingsByCategory)) {
            const criticalCount = categoryFindings.filter(f => f.severity === 'critical').length;
            const highCount = categoryFindings.filter(f => f.severity === 'high').length;
            if (criticalCount > 0 || highCount > 0) {
                recommendations.push({
                    id: `security-${category}-priority`,
                    type: 'security',
                    priority: 'high',
                    title: `Address ${category} security issues`,
                    description: `Found ${criticalCount} critical and ${highCount} high severity ${category} issues that require immediate attention`,
                    impact: 'Reduces security risk and improves compliance posture',
                    effort: 'medium',
                    category: 'security',
                    tags: [category, 'security'],
                    relatedFindings: categoryFindings.map(f => f.id),
                });
            }
        }
        return recommendations;
    }
    calculateSecurityMetrics(findings) {
        const totalFindings = findings.length;
        const criticalFindings = findings.filter(f => f.severity === 'critical').length;
        const highFindings = findings.filter(f => f.severity === 'high').length;
        const mediumFindings = findings.filter(f => f.severity === 'medium').length;
        const lowFindings = findings.filter(f => f.severity === 'low').length;
        // Calculate security score (0-100, higher is better)
        const maxPossibleScore = 100;
        const criticalPenalty = criticalFindings * 20;
        const highPenalty = highFindings * 10;
        const mediumPenalty = mediumFindings * 5;
        const lowPenalty = lowFindings * 1;
        const totalPenalty = criticalPenalty + highPenalty + mediumPenalty + lowPenalty;
        const securityScore = Math.max(0, maxPossibleScore - totalPenalty);
        // Calculate compliance score based on framework coverage
        const complianceScore = totalFindings === 0 ? 100 : Math.max(0, 100 - (totalFindings * 2));
        return {
            totalFindings,
            criticalFindings,
            highFindings,
            mediumFindings,
            lowFindings,
            complianceScore,
            securityScore,
            trendsOverTime: [], // Would be populated from historical data
        };
    }
    async getThreatIntelligence() {
        // In a real implementation, this would fetch current threat intelligence
        return {
            version: '1.0.0',
            lastUpdated: new Date(),
            threats: [],
            indicators: [],
            riskLevel: 'medium',
        };
    }
    getSecurityRules() {
        return Array.from(this.rules.values());
    }
    getComplianceFrameworks() {
        return this.complianceFrameworks;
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
    async getVulnerabilityAssessment(accountId) {
        // Implementation would integrate with vulnerability scanning services
        return {
            id: `vuln-${accountId}-${Date.now()}`,
            accountId,
            scanDate: new Date(),
            vulnerabilities: [],
            summary: {
                total: 0,
                critical: 0,
                high: 0,
                medium: 0,
                low: 0,
            },
            recommendations: [],
        };
    }
}
exports.SecurityAgent = SecurityAgent;
//# sourceMappingURL=security-agent.js.map