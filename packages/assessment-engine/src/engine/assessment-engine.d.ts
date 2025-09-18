import { EventEmitter } from 'events';
import { AssessmentRequest, AssessmentResult } from '../types/assessment-types';
export declare class AssessmentEngine extends EventEmitter {
    private ruleEngine;
    private scoringEngine;
    private recommendationEngine;
    private mlPredictor;
    private validator;
    private configManager;
    private activeAssessments;
    constructor();
    executeAssessment(request: AssessmentRequest): Promise<AssessmentResult>;
    executeMultipleAssessments(requests: AssessmentRequest[]): Promise<AssessmentResult[]>;
    getAssessmentStatus(assessmentId: string): Promise<AssessmentResult | null>;
    cancelAssessment(assessmentId: string): Promise<boolean>;
    private initializeAssessmentResult;
    private initializeEmptySummary;
    private initializeMetadata;
    private executeDataCollection;
    private executeRuleAnalysis;
    private executeScoring;
    private generateRecommendations;
    private executeMlPredictions;
    private generateSummary;
    private finalizeAssessment;
    private updateFindingsSummary;
    private setupEventHandlers;
    private emitEvent;
    getActiveAssessmentsCount(): number;
    getEngineStatus(): {
        status: 'healthy' | 'degraded' | 'unhealthy';
        activeAssessments: number;
        version: string;
        uptime: number;
    };
}
