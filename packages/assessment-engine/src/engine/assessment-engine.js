"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssessmentEngine = void 0;
const events_1 = require("events");
const assessment_types_1 = require("../types/assessment-types");
const rule_engine_1 = require("./rule-engine");
const scoring_engine_1 = require("./scoring-engine");
const recommendation_engine_1 = require("./recommendation-engine");
const predictor_1 = require("../ml/predictor");
const validator_1 = require("../utils/validator");
const config_manager_1 = require("../utils/config-manager");
class AssessmentEngine extends events_1.EventEmitter {
    ruleEngine;
    scoringEngine;
    recommendationEngine;
    mlPredictor;
    validator;
    configManager;
    activeAssessments = new Map();
    constructor() {
        super();
        this.ruleEngine = new rule_engine_1.RuleEngine();
        this.scoringEngine = new scoring_engine_1.ScoringEngine();
        this.recommendationEngine = new recommendation_engine_1.RecommendationEngine();
        this.mlPredictor = new predictor_1.MLPredictor();
        this.validator = new validator_1.AssessmentValidator();
        this.configManager = new config_manager_1.ConfigManager();
        this.setupEventHandlers();
    }
    async executeAssessment(request) {
        const startTime = Date.now();
        try {
            // Validate assessment request
            await this.validator.validateRequest(request);
            // Initialize assessment result
            const result = this.initializeAssessmentResult(request);
            this.activeAssessments.set(result.id, result);
            this.emitEvent('assessment.started', result.id, { request });
            // Execute assessment phases
            await this.executeDataCollection(request, result);
            await this.executeRuleAnalysis(request, result);
            await this.executeScoring(result);
            await this.generateRecommendations(result);
            if (request.configuration.mlEnabled) {
                await this.executeMlPredictions(request, result);
            }
            await this.generateSummary(result);
            await this.finalizeAssessment(result, startTime);
            this.emitEvent('assessment.completed', result.id, { result });
            return result;
        }
        catch (error) {
            this.emitEvent('assessment.failed', request.id, { error });
            throw new assessment_types_1.AssessmentError(`Assessment failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'ASSESSMENT_EXECUTION_ERROR', request.id);
        }
        finally {
            this.activeAssessments.delete(request.id);
        }
    }
    async executeMultipleAssessments(requests) {
        const results = [];
        const concurrency = this.configManager.get('assessment.concurrency', 3);
        // Process assessments in batches
        for (let i = 0; i < requests.length; i += concurrency) {
            const batch = requests.slice(i, i + concurrency);
            const batchPromises = batch.map(request => this.executeAssessment(request));
            try {
                const batchResults = await Promise.allSettled(batchPromises);
                for (const result of batchResults) {
                    if (result.status === 'fulfilled') {
                        results.push(result.value);
                    }
                    else {
                        console.error('Assessment failed:', result.reason);
                    }
                }
            }
            catch (error) {
                console.error('Batch assessment failed:', error);
            }
        }
        return results;
    }
    async getAssessmentStatus(assessmentId) {
        return this.activeAssessments.get(assessmentId) || null;
    }
    async cancelAssessment(assessmentId) {
        const assessment = this.activeAssessments.get(assessmentId);
        if (assessment) {
            assessment.status = 'failed';
            this.activeAssessments.delete(assessmentId);
            this.emitEvent('assessment.cancelled', assessmentId, {});
            return true;
        }
        return false;
    }
    initializeAssessmentResult(request) {
        return {
            id: `assessment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            requestId: request.id,
            accountId: request.accountId,
            region: request.region,
            type: request.assessmentTypes.length === 1 ? request.assessmentTypes[0] : 'comprehensive',
            status: 'running',
            overallScore: 0,
            findings: [],
            recommendations: [],
            predictions: [],
            summary: this.initializeEmptySummary(),
            metadata: this.initializeMetadata(),
            createdAt: new Date()
        };
    }
    initializeEmptySummary() {
        return {
            totalResources: 0,
            resourcesByType: {},
            findingsByCategory: {},
            findingsBySeverity: {},
            recommendationsByPriority: {},
            scores: {
                security: 0,
                cost: 0,
                performance: 0,
                compliance: 0
            },
            trends: {
                securityTrend: 'stable',
                costTrend: 'stable',
                performanceTrend: 'stable'
            },
            potentialSavings: {
                min: 0,
                max: 0,
                currency: 'USD',
                period: 'monthly',
                confidence: 0
            },
            criticalIssues: 0,
            automationOpportunities: 0
        };
    }
    initializeMetadata() {
        return {
            version: '1.0.0',
            engine: 'AWS-GAMECHANGE Assessment Engine',
            rulesVersion: this.ruleEngine.getVersion(),
            executionEnvironment: process.env.NODE_ENV || 'development',
            dataSourcesUsed: [],
            processingTime: {
                dataCollection: 0,
                ruleExecution: 0,
                mlProcessing: 0,
                reportGeneration: 0
            },
            resourceCoverage: {
                total: 0,
                analyzed: 0,
                skipped: 0,
                errors: 0
            }
        };
    }
    async executeDataCollection(request, result) {
        const startTime = Date.now();
        try {
            // Update resource coverage
            result.metadata.resourceCoverage.total = request.resources.length;
            result.metadata.resourceCoverage.analyzed = request.resources.length;
            // Group resources by type for summary
            result.summary.totalResources = request.resources.length;
            result.summary.resourcesByType = request.resources.reduce((acc, resource) => {
                acc[resource.type] = (acc[resource.type] || 0) + 1;
                return acc;
            }, {});
            result.metadata.dataSourcesUsed.push('AWS API', 'CloudWatch', 'Config');
        }
        finally {
            result.metadata.processingTime.dataCollection = Date.now() - startTime;
        }
    }
    async executeRuleAnalysis(request, result) {
        const startTime = Date.now();
        try {
            // Execute rules for each assessment type
            for (const assessmentType of request.assessmentTypes) {
                const findings = await this.ruleEngine.executeRules(assessmentType, request.resources, request.configuration);
                result.findings.push(...findings);
                // Emit events for critical findings
                const criticalFindings = findings.filter(f => f.severity === 'critical');
                for (const finding of criticalFindings) {
                    this.emitEvent('finding.created', result.id, { finding });
                }
            }
            // Update summary with findings
            this.updateFindingsSummary(result);
        }
        finally {
            result.metadata.processingTime.ruleExecution = Date.now() - startTime;
        }
    }
    async executeScoring(result) {
        // Calculate scores for each category
        const scores = await this.scoringEngine.calculateScores(result.findings);
        result.summary.scores = scores;
        result.overallScore = Math.round((scores.security + scores.cost + scores.performance + scores.compliance) / 4);
    }
    async generateRecommendations(result) {
        const recommendations = await this.recommendationEngine.generateRecommendations(result.findings, result.summary);
        result.recommendations = recommendations;
        // Update summary with recommendations
        result.summary.recommendationsByPriority = recommendations.reduce((acc, rec) => {
            acc[rec.priority] = (acc[rec.priority] || 0) + 1;
            return acc;
        }, {});
        result.summary.automationOpportunities = recommendations.filter(r => r.automatable).length;
        // Calculate potential savings
        const totalSavings = recommendations.reduce((total, rec) => {
            return total + (rec.savings?.max || 0);
        }, 0);
        result.summary.potentialSavings = {
            min: totalSavings * 0.6, // Conservative estimate
            max: totalSavings,
            currency: 'USD',
            period: 'monthly',
            confidence: 0.8
        };
        // Emit events for high-priority recommendations
        const highPriorityRecs = recommendations.filter(r => r.priority === 'critical' || r.priority === 'high');
        for (const recommendation of highPriorityRecs) {
            this.emitEvent('recommendation.generated', result.id, { recommendation });
        }
    }
    async executeMlPredictions(request, result) {
        const startTime = Date.now();
        try {
            const predictions = await this.mlPredictor.generatePredictions(request.resources, result.findings, request.configuration);
            result.predictions = predictions;
            // Emit events for significant predictions
            for (const prediction of predictions) {
                if (prediction.confidence > 0.8) {
                    this.emitEvent('prediction.made', result.id, { prediction });
                }
            }
        }
        finally {
            result.metadata.processingTime.mlProcessing = Date.now() - startTime;
        }
    }
    async generateSummary(result) {
        // Update critical issues count
        result.summary.criticalIssues = result.findings.filter(f => f.severity === 'critical').length;
        // Determine trends (simplified logic - in real implementation, this would compare with historical data)
        result.summary.trends = {
            securityTrend: result.summary.scores.security >= 80 ? 'improving' :
                result.summary.scores.security >= 60 ? 'stable' : 'degrading',
            costTrend: result.summary.potentialSavings.max > 1000 ? 'increasing' : 'stable',
            performanceTrend: result.summary.scores.performance >= 80 ? 'improving' :
                result.summary.scores.performance >= 60 ? 'stable' : 'degrading'
        };
    }
    async finalizeAssessment(result, startTime) {
        result.status = 'completed';
        result.completedAt = new Date();
        result.executionTime = Date.now() - startTime;
        // Final metadata updates
        result.metadata.processingTime.reportGeneration = 100; // Placeholder
    }
    updateFindingsSummary(result) {
        result.summary.findingsByCategory = result.findings.reduce((acc, finding) => {
            acc[finding.category] = (acc[finding.category] || 0) + 1;
            return acc;
        }, {});
        result.summary.findingsBySeverity = result.findings.reduce((acc, finding) => {
            acc[finding.severity] = (acc[finding.severity] || 0) + 1;
            return acc;
        }, {});
    }
    setupEventHandlers() {
        this.on('threshold.breached', (assessmentId, data) => {
            console.warn(`Threshold breached in assessment ${assessmentId}:`, data);
        });
        this.on('assessment.failed', (assessmentId, data) => {
            console.error(`Assessment ${assessmentId} failed:`, data.error);
        });
    }
    emitEvent(type, assessmentId, data) {
        const event = {
            id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: type,
            assessmentId,
            timestamp: new Date(),
            data,
            source: 'AssessmentEngine'
        };
        this.emit(type, assessmentId, data);
        this.emit('event', event);
    }
    // Utility methods for external monitoring
    getActiveAssessmentsCount() {
        return this.activeAssessments.size;
    }
    getEngineStatus() {
        return {
            status: 'healthy',
            activeAssessments: this.activeAssessments.size,
            version: '1.0.0',
            uptime: process.uptime()
        };
    }
}
exports.AssessmentEngine = AssessmentEngine;
//# sourceMappingURL=assessment-engine.js.map