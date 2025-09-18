"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityAnalyzer = void 0;
const logger_js_1 = require("../utils/logger.js");
class SecurityAnalyzer {
    rules = [];
    constructor() {
        this.initializeRules();
    }
    initializeRules() {
        // EC2 Security Rules
        this.rules.push({
            id: 'ec2-public-instance',
            name: 'EC2 Instance with Public IP',
            description: 'EC2 instance has a public IP address',
            severity: 'medium',
            category: 'network-security',
            frameworks: ['CIS', 'SOC2'],
            resourceTypes: ['instance'],
            evaluate: (resource) => {
                if (resource.type === 'instance' && resource.metadata.publicIpAddress) {
                    return {
                        id: `${resource.id}-public-ip`,
                        severity: 'medium',
                        title: 'EC2 Instance with Public IP',
                        description: `EC2 instance ${resource.id} has a public IP address (${resource.metadata.publicIpAddress})`,
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            service: resource.service,
                            region: resource.region,
                        },
                        impact: 'Instance is directly accessible from the internet, increasing attack surface',
                        remediation: 'Consider using a NAT Gateway or Application Load Balancer instead of direct public access',
                        references: [
                            'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-instance-addressing.html',
                        ],
                        tags: ['network', 'exposure'],
                    };
                }
                return null;
            },
        });
        this.rules.push({
            id: 'sg-unrestricted-ssh',
            name: 'Security Group allows unrestricted SSH',
            description: 'Security group allows SSH access from 0.0.0.0/0',
            severity: 'critical',
            category: 'network-security',
            frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
            resourceTypes: ['security-group'],
            evaluate: (resource) => {
                if (resource.type === 'security-group') {
                    const ingressRules = resource.metadata.ingressRules || [];
                    const sshRule = ingressRules.find((rule) => rule.FromPort === 22 &&
                        rule.ToPort === 22 &&
                        rule.IpRanges?.some((range) => range.CidrIp === '0.0.0.0/0'));
                    if (sshRule) {
                        return {
                            id: `${resource.id}-unrestricted-ssh`,
                            severity: 'critical',
                            title: 'Security Group allows unrestricted SSH access',
                            description: `Security group ${resource.id} allows SSH (port 22) access from anywhere (0.0.0.0/0)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Unrestricted SSH access allows potential attackers to attempt brute force attacks',
                            remediation: 'Restrict SSH access to specific IP ranges or use AWS Systems Manager Session Manager',
                            references: [
                                'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/security-group-rules-reference.html',
                            ],
                            tags: ['ssh', 'unrestricted-access', 'critical'],
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'sg-unrestricted-rdp',
            name: 'Security Group allows unrestricted RDP',
            description: 'Security group allows RDP access from 0.0.0.0/0',
            severity: 'critical',
            category: 'network-security',
            frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
            resourceTypes: ['security-group'],
            evaluate: (resource) => {
                if (resource.type === 'security-group') {
                    const ingressRules = resource.metadata.ingressRules || [];
                    const rdpRule = ingressRules.find((rule) => rule.FromPort === 3389 &&
                        rule.ToPort === 3389 &&
                        rule.IpRanges?.some((range) => range.CidrIp === '0.0.0.0/0'));
                    if (rdpRule) {
                        return {
                            id: `${resource.id}-unrestricted-rdp`,
                            severity: 'critical',
                            title: 'Security Group allows unrestricted RDP access',
                            description: `Security group ${resource.id} allows RDP (port 3389) access from anywhere (0.0.0.0/0)`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Unrestricted RDP access allows potential attackers to attempt brute force attacks',
                            remediation: 'Restrict RDP access to specific IP ranges or use AWS Systems Manager Session Manager',
                            references: [
                                'https://docs.aws.amazon.com/AWSEC2/latest/WindowsGuide/connecting_to_windows_instance.html',
                            ],
                            tags: ['rdp', 'unrestricted-access', 'critical'],
                        };
                    }
                }
                return null;
            },
        });
        // S3 Security Rules
        this.rules.push({
            id: 's3-bucket-public-read',
            name: 'S3 Bucket allows public read access',
            description: 'S3 bucket is configured to allow public read access',
            severity: 'high',
            category: 'data-protection',
            frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
            resourceTypes: ['bucket'],
            evaluate: (resource) => {
                if (resource.type === 'bucket') {
                    // This would need to check bucket policy and ACL
                    // For now, we'll simulate the check
                    const isPublicRead = resource.metadata.publicRead || false;
                    if (isPublicRead) {
                        return {
                            id: `${resource.id}-public-read`,
                            severity: 'high',
                            title: 'S3 Bucket allows public read access',
                            description: `S3 bucket ${resource.id} is configured to allow public read access`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Sensitive data may be exposed to unauthorized users',
                            remediation: 'Review bucket policy and ACL settings to restrict public access',
                            references: [
                                'https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html',
                            ],
                            tags: ['s3', 'public-access', 'data-exposure'],
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 's3-bucket-encryption',
            name: 'S3 Bucket without encryption',
            description: 'S3 bucket does not have server-side encryption enabled',
            severity: 'medium',
            category: 'data-protection',
            frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
            resourceTypes: ['bucket'],
            evaluate: (resource) => {
                if (resource.type === 'bucket' && !resource.metadata.encryption) {
                    return {
                        id: `${resource.id}-no-encryption`,
                        severity: 'medium',
                        title: 'S3 Bucket without server-side encryption',
                        description: `S3 bucket ${resource.id} does not have server-side encryption enabled`,
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            service: resource.service,
                            region: resource.region,
                        },
                        impact: 'Data at rest is not encrypted, potentially exposing sensitive information',
                        remediation: 'Enable server-side encryption using AWS KMS or S3-managed keys',
                        references: [
                            'https://docs.aws.amazon.com/AmazonS3/latest/userguide/serv-side-encryption.html',
                        ],
                        tags: ['s3', 'encryption', 'data-protection'],
                    };
                }
                return null;
            },
        });
        this.rules.push({
            id: 's3-bucket-versioning',
            name: 'S3 Bucket without versioning',
            description: 'S3 bucket does not have versioning enabled',
            severity: 'low',
            category: 'data-protection',
            frameworks: ['CIS'],
            resourceTypes: ['bucket'],
            evaluate: (resource) => {
                if (resource.type === 'bucket' && resource.metadata.versioning !== 'Enabled') {
                    return {
                        id: `${resource.id}-no-versioning`,
                        severity: 'low',
                        title: 'S3 Bucket without versioning',
                        description: `S3 bucket ${resource.id} does not have versioning enabled`,
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            service: resource.service,
                            region: resource.region,
                        },
                        impact: 'Accidental deletion or modification of objects cannot be easily recovered',
                        remediation: 'Enable versioning to protect against accidental deletion or modification',
                        references: [
                            'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html',
                        ],
                        tags: ['s3', 'versioning', 'data-protection'],
                    };
                }
                return null;
            },
        });
        // RDS Security Rules
        this.rules.push({
            id: 'rds-public-access',
            name: 'RDS Instance with public access',
            description: 'RDS instance is publicly accessible',
            severity: 'high',
            category: 'network-security',
            frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
            resourceTypes: ['db-instance'],
            evaluate: (resource) => {
                if (resource.type === 'db-instance' && resource.metadata.publiclyAccessible) {
                    return {
                        id: `${resource.id}-public-access`,
                        severity: 'high',
                        title: 'RDS Instance with public access',
                        description: `RDS instance ${resource.id} is configured to be publicly accessible`,
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            service: resource.service,
                            region: resource.region,
                        },
                        impact: 'Database is accessible from the internet, increasing attack surface',
                        remediation: 'Disable public accessibility and use VPC endpoints or bastion hosts for access',
                        references: [
                            'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.WorkingWithRDSInstanceinaVPC.html',
                        ],
                        tags: ['rds', 'public-access', 'database'],
                    };
                }
                return null;
            },
        });
        this.rules.push({
            id: 'rds-encryption',
            name: 'RDS Instance without encryption',
            description: 'RDS instance does not have encryption at rest enabled',
            severity: 'medium',
            category: 'data-protection',
            frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
            resourceTypes: ['db-instance'],
            evaluate: (resource) => {
                if (resource.type === 'db-instance' && !resource.metadata.storageEncrypted) {
                    return {
                        id: `${resource.id}-no-encryption`,
                        severity: 'medium',
                        title: 'RDS Instance without encryption at rest',
                        description: `RDS instance ${resource.id} does not have encryption at rest enabled`,
                        resource: {
                            id: resource.id,
                            type: resource.type,
                            service: resource.service,
                            region: resource.region,
                        },
                        impact: 'Database data at rest is not encrypted, potentially exposing sensitive information',
                        remediation: 'Enable encryption at rest using AWS KMS keys',
                        references: [
                            'https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html',
                        ],
                        tags: ['rds', 'encryption', 'data-protection'],
                    };
                }
                return null;
            },
        });
        // IAM Security Rules
        this.rules.push({
            id: 'iam-user-no-mfa',
            name: 'IAM User without MFA',
            description: 'IAM user does not have MFA enabled',
            severity: 'medium',
            category: 'identity-access',
            frameworks: ['CIS', 'SOC2'],
            resourceTypes: ['user'],
            evaluate: (resource) => {
                if (resource.type === 'user') {
                    // This would need to check MFA devices
                    // For now, we'll simulate the check
                    const hasMFA = resource.metadata.mfaEnabled || false;
                    if (!hasMFA) {
                        return {
                            id: `${resource.id}-no-mfa`,
                            severity: 'medium',
                            title: 'IAM User without MFA',
                            description: `IAM user ${resource.name} does not have MFA enabled`,
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'User account is vulnerable to credential compromise',
                            remediation: 'Enable MFA for all IAM users with console access',
                            references: [
                                'https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html',
                            ],
                            tags: ['iam', 'mfa', 'authentication'],
                        };
                    }
                }
                return null;
            },
        });
        this.rules.push({
            id: 'iam-root-access-key',
            name: 'Root account has access keys',
            description: 'Root account has active access keys',
            severity: 'critical',
            category: 'identity-access',
            frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
            resourceTypes: ['user'],
            evaluate: (resource) => {
                if (resource.type === 'user' && resource.name === 'root') {
                    // This would need to check for access keys
                    // For now, we'll simulate the check
                    const hasAccessKeys = resource.metadata.hasAccessKeys || false;
                    if (hasAccessKeys) {
                        return {
                            id: `${resource.id}-root-access-keys`,
                            severity: 'critical',
                            title: 'Root account has access keys',
                            description: 'Root account has active access keys which should be removed',
                            resource: {
                                id: resource.id,
                                type: resource.type,
                                service: resource.service,
                                region: resource.region,
                            },
                            impact: 'Root account compromise would provide full access to all AWS resources',
                            remediation: 'Remove root account access keys and use IAM users with appropriate permissions',
                            references: [
                                'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html#remove-credentials',
                            ],
                            tags: ['iam', 'root-account', 'access-keys', 'critical'],
                        };
                    }
                }
                return null;
            },
        });
    }
    async analyzeResources(resources) {
        const findings = [];
        logger_js_1.logger.info(`Starting security analysis of ${resources.length} resources`);
        for (const resource of resources) {
            for (const rule of this.rules) {
                if (rule.resourceTypes.includes(resource.type)) {
                    try {
                        const finding = rule.evaluate(resource);
                        if (finding) {
                            findings.push(finding);
                            (0, logger_js_1.logSecurityFinding)(finding.severity, finding.title, resource.id, {
                                rule: rule.id,
                                category: rule.category,
                            });
                        }
                    }
                    catch (error) {
                        logger_js_1.logger.error(`Error evaluating rule ${rule.id} for resource ${resource.id}:`, error);
                    }
                }
            }
        }
        logger_js_1.logger.info(`Security analysis completed. Found ${findings.length} security findings`);
        return findings;
    }
    async analyze(options) {
        // This would perform a comprehensive security analysis
        // For now, return a mock analysis result
        return {
            accountId: options.accountId,
            timestamp: new Date(),
            frameworks: options.complianceFrameworks || ['CIS'],
            summary: {
                totalChecks: 50,
                passedChecks: 35,
                failedChecks: 15,
                score: 70,
            },
            findings: [
                {
                    severity: 'critical',
                    count: 2,
                    categories: ['network-security', 'identity-access'],
                },
                {
                    severity: 'high',
                    count: 5,
                    categories: ['data-protection', 'network-security'],
                },
                {
                    severity: 'medium',
                    count: 8,
                    categories: ['data-protection', 'identity-access'],
                },
            ],
            recommendations: [
                'Enable MFA for all IAM users',
                'Restrict security group rules',
                'Enable encryption for S3 buckets and RDS instances',
            ],
        };
    }
    getRules() {
        return this.rules;
    }
    getRulesByFramework(framework) {
        return this.rules.filter(rule => rule.frameworks.includes(framework));
    }
    getRulesByCategory(category) {
        return this.rules.filter(rule => rule.category === category);
    }
}
exports.SecurityAnalyzer = SecurityAnalyzer;
//# sourceMappingURL=analyzer.js.map