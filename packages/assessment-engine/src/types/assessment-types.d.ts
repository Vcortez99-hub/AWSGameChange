export interface AssessmentRequest {
    id: string;
    accountId: string;
    region: string;
    assessmentTypes: AssessmentType[];
    resources: AWSResource[];
    configuration: AssessmentConfiguration;
    createdAt: Date;
    priority: 'low' | 'medium' | 'high' | 'critical';
}
export interface AssessmentConfiguration {
    frameworks: string[];
    rulesets: string[];
    thresholds: AssessmentThresholds;
    mlEnabled: boolean;
    reportFormat: 'json' | 'pdf' | 'html' | 'csv';
    includeRecommendations: boolean;
    includePredictions: boolean;
}
export interface AssessmentThresholds {
    security: {
        criticalScore: number;
        highScore: number;
        mediumScore: number;
    };
    cost: {
        savingsThreshold: number;
        wasteThreshold: number;
    };
    performance: {
        cpuThreshold: number;
        memoryThreshold: number;
        responseTimeThreshold: number;
    };
    compliance: {
        minimumScore: number;
        criticalControlFailures: number;
    };
}
export type AssessmentType = 'security' | 'cost' | 'performance' | 'compliance' | 'comprehensive';
export interface AWSResource {
    id: string;
    type: string;
    region: string;
    accountId: string;
    name?: string;
    tags: Record<string, string>;
    metadata: Record<string, any>;
    createdAt: Date;
    lastModified: Date;
    status: 'active' | 'inactive' | 'terminated';
}
export interface AssessmentResult {
    id: string;
    requestId: string;
    accountId: string;
    region: string;
    type: AssessmentType;
    status: 'pending' | 'running' | 'completed' | 'failed';
    overallScore: number;
    findings: Finding[];
    recommendations: Recommendation[];
    predictions?: Prediction[];
    summary: AssessmentSummary;
    metadata: AssessmentMetadata;
    createdAt: Date;
    completedAt?: Date;
    executionTime?: number;
}
export interface Finding {
    id: string;
    resourceId: string;
    resourceType: string;
    category: 'security' | 'cost' | 'performance' | 'compliance';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
    impact: string;
    recommendation: string;
    ruleId: string;
    evidence: Evidence[];
    metadata: Record<string, any>;
    createdAt: Date;
}
export interface Evidence {
    type: 'configuration' | 'metric' | 'log' | 'policy';
    source: string;
    data: any;
    timestamp: Date;
}
export interface Recommendation {
    id: string;
    type: 'security' | 'cost' | 'performance' | 'compliance';
    priority: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
    impact: string;
    effort: 'low' | 'medium' | 'high';
    savings?: CostSavings;
    steps: string[];
    resources: string[];
    tags: string[];
    automatable: boolean;
    estimatedImplementationTime?: number;
    dependencies?: string[];
    risks?: string[];
}
export interface CostSavings {
    min: number;
    max: number;
    currency: string;
    period: 'monthly' | 'yearly';
    confidence: number;
}
export interface Prediction {
    id: string;
    type: 'cost' | 'performance' | 'security' | 'usage';
    resourceId?: string;
    timeframe: 'daily' | 'weekly' | 'monthly' | 'yearly';
    prediction: any;
    confidence: number;
    factors: string[];
    createdAt: Date;
    validUntil: Date;
}
export interface AssessmentSummary {
    totalResources: number;
    resourcesByType: Record<string, number>;
    findingsByCategory: Record<string, number>;
    findingsBySeverity: Record<string, number>;
    recommendationsByPriority: Record<string, number>;
    scores: {
        security: number;
        cost: number;
        performance: number;
        compliance: number;
    };
    trends: {
        securityTrend: 'improving' | 'stable' | 'degrading';
        costTrend: 'decreasing' | 'stable' | 'increasing';
        performanceTrend: 'improving' | 'stable' | 'degrading';
    };
    potentialSavings: CostSavings;
    criticalIssues: number;
    automationOpportunities: number;
}
export interface AssessmentMetadata {
    version: string;
    engine: string;
    rulesVersion: string;
    mlModelVersion?: string;
    executionEnvironment: string;
    dataSourcesUsed: string[];
    processingTime: {
        dataCollection: number;
        ruleExecution: number;
        mlProcessing?: number;
        reportGeneration: number;
    };
    resourceCoverage: {
        total: number;
        analyzed: number;
        skipped: number;
        errors: number;
    };
}
export interface AssessmentHistory {
    accountId: string;
    assessments: AssessmentHistoryEntry[];
    trends: AssessmentTrends;
    benchmarks: AssessmentBenchmarks;
}
export interface AssessmentHistoryEntry {
    id: string;
    date: Date;
    type: AssessmentType;
    score: number;
    findingsCount: number;
    recommendationsCount: number;
    status: 'completed' | 'failed';
}
export interface AssessmentTrends {
    security: TrendData;
    cost: TrendData;
    performance: TrendData;
    compliance: TrendData;
}
export interface TrendData {
    current: number;
    previous: number;
    change: number;
    trend: 'improving' | 'stable' | 'degrading';
    dataPoints: {
        date: Date;
        value: number;
    }[];
}
export interface AssessmentBenchmarks {
    industry: {
        security: number;
        cost: number;
        performance: number;
        compliance: number;
    };
    peers: {
        security: number;
        cost: number;
        performance: number;
        compliance: number;
    };
    bestPractice: {
        security: number;
        cost: number;
        performance: number;
        compliance: number;
    };
}
export interface AssessmentReport {
    id: string;
    assessmentId: string;
    format: 'json' | 'pdf' | 'html' | 'csv';
    content: any;
    metadata: {
        generatedAt: Date;
        version: string;
        template: string;
        customizations: string[];
    };
    downloadUrl?: string;
    expiresAt?: Date;
}
export interface AssessmentSchedule {
    id: string;
    accountId: string;
    name: string;
    description: string;
    assessmentTypes: AssessmentType[];
    configuration: AssessmentConfiguration;
    schedule: {
        frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
        dayOfWeek?: number;
        dayOfMonth?: number;
        hour: number;
        timezone: string;
    };
    enabled: boolean;
    lastRun?: Date;
    nextRun: Date;
    createdAt: Date;
    updatedAt: Date;
}
export interface AssessmentNotification {
    id: string;
    assessmentId: string;
    type: 'completion' | 'failure' | 'critical-finding' | 'threshold-breach';
    severity: 'info' | 'warning' | 'error' | 'critical';
    title: string;
    message: string;
    recipients: string[];
    channels: ('email' | 'slack' | 'webhook')[];
    sent: boolean;
    sentAt?: Date;
    createdAt: Date;
}
export interface AssessmentEvent {
    id: string;
    type: AssessmentEventType;
    assessmentId: string;
    timestamp: Date;
    data: any;
    source: string;
}
export type AssessmentEventType = 'assessment.started' | 'assessment.completed' | 'assessment.failed' | 'finding.created' | 'recommendation.generated' | 'prediction.made' | 'threshold.breached' | 'rule.executed' | 'ml.prediction.completed';
export declare class AssessmentError extends Error {
    code: string;
    assessmentId?: string | undefined;
    resourceId?: string | undefined;
    constructor(message: string, code: string, assessmentId?: string | undefined, resourceId?: string | undefined);
}
export declare class RuleExecutionError extends AssessmentError {
    ruleId: string;
    constructor(message: string, ruleId: string, assessmentId?: string, resourceId?: string);
}
export declare class MLPredictionError extends AssessmentError {
    modelId: string;
    constructor(message: string, modelId: string, assessmentId?: string);
}
