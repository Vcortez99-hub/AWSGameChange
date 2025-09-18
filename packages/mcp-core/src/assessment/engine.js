"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssessmentEngine = void 0;
const analyzer_js_1 = require("../security/analyzer.js");
const analyzer_js_2 = require("../cost/analyzer.js");
const analyzer_js_3 = require("../performance/analyzer.js");
const logger_js_1 = require("../utils/logger.js");
class AssessmentEngine {
    securityAnalyzer;
    costAnalyzer;
    performanceAnalyzer;
    assessmentHistory = new Map();
    constructor() {
        this.securityAnalyzer = new analyzer_js_1.SecurityAnalyzer();
        this.costAnalyzer = new analyzer_js_2.CostAnalyzer();
        this.performanceAnalyzer = new analyzer_js_3.PerformanceAnalyzer();
    }
    async runAssessment(scanResult) {
        const assessmentId = `assessment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const startTime = Date.now();
        (0, logger_js_1.logAssessmentProgress)(assessmentId, 'started', 0, {
            accountId: scanResult.accountId,
            resourceCount: scanResult.resources.length,
        });
        try {
            // Initialize assessment result
            const assessment = {
                id: assessmentId,
                accountId: scanResult.accountId,
                timestamp: new Date(),
                overallScore: 0,
                summary: this.initializeSummary(),
                findings: [],
                recommendations: [],
                metadata: {
                    scanDuration: Date.now() - scanResult.timestamp.getTime(),
                    assessmentDuration: 0,
                    resourcesAnalyzed: scanResult.resources.length,
                    rulesEvaluated: 0,
                },
            };
            // Run security analysis
            (0, logger_js_1.logAssessmentProgress)(assessmentId, 'security_analysis', 25);
            const securityFindings = await this.securityAnalyzer.analyzeResources(scanResult.resources);
            assessment.findings.push(...this.convertSecurityFindings(securityFindings));
            // Run cost analysis
            (0, logger_js_1.logAssessmentProgress)(assessmentId, 'cost_analysis', 50);
            const costFindings = await this.costAnalyzer.analyzeResources(scanResult.resources);
            assessment.findings.push(...this.convertCostFindings(costFindings));
            // Run performance analysis
            (0, logger_js_1.logAssessmentProgress)(assessmentId, 'performance_analysis', 75);
            const performanceFindings = await this.performanceAnalyzer.analyzeResources(scanResult.resources);
            assessment.findings.push(...this.convertPerformanceFindings(performanceFindings));
            // Generate summary and score
            (0, logger_js_1.logAssessmentProgress)(assessmentId, 'generating_summary', 90);
            assessment.summary = this.generateSummary(assessment.findings);
            assessment.overallScore = this.calculateOverallScore(assessment.summary);
            // Generate recommendations
            (0, logger_js_1.logAssessmentProgress)(assessmentId, 'generating_recommendations', 95);
            assessment.recommendations = await this.generateRecommendations(assessment.findings, scanResult.resources);
            // Finalize assessment
            assessment.metadata.assessmentDuration = Date.now() - startTime;
            assessment.metadata.rulesEvaluated = this.getTotalRulesEvaluated();
            // Store in history
            this.assessmentHistory.set(assessmentId, assessment);
            (0, logger_js_1.logAssessmentProgress)(assessmentId, 'completed', 100, {
                overallScore: assessment.overallScore,
                findingsCount: assessment.findings.length,
                recommendationsCount: assessment.recommendations.length,
            });
            return assessment;
        }
        catch (error) {
            logger_js_1.logger.error(`Assessment failed for ${scanResult.accountId}:`, error);
            throw error;
        }
    }
    initializeSummary() {
        return {
            security: {
                score: 0,
                criticalFindings: 0,
                highFindings: 0,
                mediumFindings: 0,
                lowFindings: 0,
            },
            cost: {
                score: 0,
                potentialSavings: 0,
                wastedResources: 0,
                optimizationOpportunities: 0,
            },
            performance: {
                score: 0,
                bottlenecks: 0,
                underutilizedResources: 0,
                scalabilityIssues: 0,
            },
            compliance: {
                score: 0,
                frameworks: ['CIS', 'SOC2', 'PCI-DSS'],
                passedChecks: 0,
                failedChecks: 0,
            },
        };
    }
    convertSecurityFindings(securityFindings) {
        return securityFindings.map(finding => ({
            id: `sec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'security',
            severity: finding.severity,
            title: finding.title,
            description: finding.description,
            resource: finding.resource,
            impact: finding.impact,
            remediation: finding.remediation,
            references: finding.references || [],
            tags: finding.tags || [],
            metadata: finding.metadata || {},
        }));
    }
    convertCostFindings(costFindings) {
        return costFindings.map(finding => ({
            id: `cost-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'cost',
            severity: finding.severity,
            title: finding.title,
            description: finding.description,
            resource: finding.resource,
            impact: `Potential savings: $${finding.potentialSavings}/month`,
            remediation: finding.remediation,
            references: finding.references || [],
            tags: finding.tags || [],
            metadata: { ...finding.metadata, potentialSavings: finding.potentialSavings },
        }));
    }
    convertPerformanceFindings(performanceFindings) {
        return performanceFindings.map(finding => ({
            id: `perf-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'performance',
            severity: finding.severity,
            title: finding.title,
            description: finding.description,
            resource: finding.resource,
            impact: finding.impact,
            remediation: finding.remediation,
            references: finding.references || [],
            tags: finding.tags || [],
            metadata: finding.metadata || {},
        }));
    }
    generateSummary(findings) {
        const summary = this.initializeSummary();
        findings.forEach(finding => {
            switch (finding.type) {
                case 'security':
                    summary.security[`${finding.severity}Findings`]++;
                    break;
                case 'cost':
                    summary.cost.optimizationOpportunities++;
                    if (finding.metadata.potentialSavings) {
                        summary.cost.potentialSavings += finding.metadata.potentialSavings;
                    }
                    break;
                case 'performance':
                    if (finding.tags.includes('bottleneck')) {
                        summary.performance.bottlenecks++;
                    }
                    if (finding.tags.includes('underutilized')) {
                        summary.performance.underutilizedResources++;
                    }
                    if (finding.tags.includes('scalability')) {
                        summary.performance.scalabilityIssues++;
                    }
                    break;
                case 'compliance':
                    if (finding.severity === 'critical' || finding.severity === 'high') {
                        summary.compliance.failedChecks++;
                    }
                    else {
                        summary.compliance.passedChecks++;
                    }
                    break;
            }
        });
        // Calculate scores
        summary.security.score = this.calculateSecurityScore(summary.security);
        summary.cost.score = this.calculateCostScore(summary.cost);
        summary.performance.score = this.calculatePerformanceScore(summary.performance);
        summary.compliance.score = this.calculateComplianceScore(summary.compliance);
        return summary;
    }
    calculateSecurityScore(security) {
        const totalFindings = security.criticalFindings + security.highFindings + security.mediumFindings + security.lowFindings;
        if (totalFindings === 0)
            return 100;
        const weightedScore = (security.criticalFindings * 0 +
            security.highFindings * 25 +
            security.mediumFindings * 50 +
            security.lowFindings * 75) / totalFindings;
        return Math.max(0, Math.min(100, weightedScore));
    }
    calculateCostScore(cost) {
        // Score based on optimization opportunities and potential savings
        if (cost.optimizationOpportunities === 0)
            return 100;
        const savingsImpact = Math.min(cost.potentialSavings / 1000, 50); // Cap at 50 points
        const opportunityImpact = Math.min(cost.optimizationOpportunities * 2, 50); // Cap at 50 points
        return Math.max(0, 100 - savingsImpact - opportunityImpact);
    }
    calculatePerformanceScore(performance) {
        const totalIssues = performance.bottlenecks + performance.underutilizedResources + performance.scalabilityIssues;
        if (totalIssues === 0)
            return 100;
        const impactScore = (performance.bottlenecks * 20 +
            performance.underutilizedResources * 10 +
            performance.scalabilityIssues * 15);
        return Math.max(0, 100 - impactScore);
    }
    calculateComplianceScore(compliance) {
        const totalChecks = compliance.passedChecks + compliance.failedChecks;
        if (totalChecks === 0)
            return 100;
        return Math.round((compliance.passedChecks / totalChecks) * 100);
    }
    calculateOverallScore(summary) {
        const weights = {
            security: 0.4,
            cost: 0.2,
            performance: 0.2,
            compliance: 0.2,
        };
        return Math.round(summary.security.score * weights.security +
            summary.cost.score * weights.cost +
            summary.performance.score * weights.performance +
            summary.compliance.score * weights.compliance);
    }
    async generateRecommendations(findings, resources) {
        const recommendations = [];
        // Group findings by type and severity
        const criticalSecurityFindings = findings.filter(f => f.type === 'security' && f.severity === 'critical');
        const highCostFindings = findings.filter(f => f.type === 'cost' && f.severity === 'high');
        const performanceBottlenecks = findings.filter(f => f.type === 'performance' && f.tags.includes('bottleneck'));
        // Generate security recommendations
        if (criticalSecurityFindings.length > 0) {
            recommendations.push({
                id: 'rec-security-critical',
                category: 'security',
                priority: 'high',
                title: 'Address Critical Security Vulnerabilities',
                description: `${criticalSecurityFindings.length} critical security issues require immediate attention`,
                benefits: [
                    'Reduce security risk exposure',
                    'Improve compliance posture',
                    'Prevent potential data breaches',
                ],
                implementation: {
                    effort: 'high',
                    timeline: '1-2 weeks',
                    steps: [
                        'Review all critical security findings',
                        'Prioritize based on business impact',
                        'Implement security controls',
                        'Validate remediation',
                    ],
                    automation: true,
                },
                impact: {
                    cost: 0,
                    security: 80,
                    performance: 0,
                },
                resources: criticalSecurityFindings.map(f => f.resource.id),
            });
        }
        // Generate cost optimization recommendations
        if (highCostFindings.length > 0) {
            const totalSavings = highCostFindings.reduce((sum, f) => sum + (f.metadata.potentialSavings || 0), 0);
            recommendations.push({
                id: 'rec-cost-optimization',
                category: 'cost',
                priority: 'medium',
                title: 'Implement Cost Optimization Measures',
                description: `Potential monthly savings of $${totalSavings.toFixed(2)} identified`,
                benefits: [
                    `Save $${totalSavings.toFixed(2)} per month`,
                    'Improve resource utilization',
                    'Optimize cloud spending',
                ],
                implementation: {
                    effort: 'medium',
                    timeline: '2-4 weeks',
                    steps: [
                        'Review underutilized resources',
                        'Right-size instances',
                        'Implement auto-scaling',
                        'Set up cost monitoring',
                    ],
                    automation: true,
                },
                impact: {
                    cost: 70,
                    security: 0,
                    performance: 20,
                },
                resources: highCostFindings.map(f => f.resource.id),
            });
        }
        // Generate performance recommendations
        if (performanceBottlenecks.length > 0) {
            recommendations.push({
                id: 'rec-performance-optimization',
                category: 'performance',
                priority: 'medium',
                title: 'Resolve Performance Bottlenecks',
                description: `${performanceBottlenecks.length} performance bottlenecks identified`,
                benefits: [
                    'Improve application response times',
                    'Enhance user experience',
                    'Increase system throughput',
                ],
                implementation: {
                    effort: 'medium',
                    timeline: '3-6 weeks',
                    steps: [
                        'Analyze performance metrics',
                        'Optimize database queries',
                        'Implement caching strategies',
                        'Scale critical components',
                    ],
                    automation: false,
                },
                impact: {
                    cost: 10,
                    security: 0,
                    performance: 90,
                },
                resources: performanceBottlenecks.map(f => f.resource.id),
            });
        }
        return recommendations;
    }
    getTotalRulesEvaluated() {
        // This would be calculated based on the actual rules evaluated
        // For now, return a mock value
        return 150;
    }
    async getAssessmentHistory() {
        return Array.from(this.assessmentHistory.values());
    }
    async getAssessment(assessmentId) {
        return this.assessmentHistory.get(assessmentId) || null;
    }
}
exports.AssessmentEngine = AssessmentEngine;
//# sourceMappingURL=engine.js.map