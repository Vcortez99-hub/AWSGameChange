export interface AWSCredentials {
    accessKeyId: string;
    secretAccessKey: string;
    sessionToken?: string;
    region: string;
}
export interface AWSAccount {
    id: string;
    name: string;
    credentials: AWSCredentials;
    regions: string[];
    tags?: Record<string, string>;
    metadata?: {
        organizationId?: string;
        organizationUnit?: string;
        accountType?: 'production' | 'staging' | 'development' | 'sandbox';
        owner?: string;
        costCenter?: string;
    };
}
export interface AssessmentTask {
    id: string;
    type: 'security' | 'cost' | 'performance' | 'compliance' | 'full';
    accountId: string;
    regions?: string[];
    services?: string[];
    priority: 'low' | 'medium' | 'high' | 'critical';
    status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
    progress: number;
    startTime?: Date;
    endTime?: Date;
    error?: string;
    metadata?: any;
}
export interface AssessmentResult {
    taskId: string;
    accountId: string;
    type: string;
    timestamp: Date;
    summary: {
        totalResources: number;
        totalFindings: number;
        criticalFindings: number;
        highFindings: number;
        mediumFindings: number;
        lowFindings: number;
        score: number;
    };
    findings: Finding[];
    recommendations: Recommendation[];
    metadata?: any;
}
export interface Finding {
    id: string;
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    category: string;
    title: string;
    description: string;
    resource: {
        id: string;
        type: string;
        service: string;
        region: string;
        arn?: string;
    };
    remediation: string;
    references?: string[];
    tags?: string[];
    metadata?: any;
}
export interface Recommendation {
    id: string;
    category: string;
    priority: 'high' | 'medium' | 'low';
    title: string;
    description: string;
    impact: string;
    effort: 'low' | 'medium' | 'high';
    savings?: number;
    implementation: string;
    references?: string[];
    tags?: string[];
}
export interface WorkerConfig {
    maxConcurrentTasks: number;
    taskTimeout: number;
    retryAttempts: number;
    retryDelay: number;
    healthCheckInterval: number;
}
export interface AgentConfig {
    enabled: boolean;
    priority: number;
    timeout: number;
    retryAttempts: number;
    resources?: string[];
    regions?: string[];
    customRules?: any[];
}
export interface SecurityConfig extends AgentConfig {
    complianceFrameworks: string[];
    customSecurityRules: any[];
    severityThresholds: {
        critical: number;
        high: number;
        medium: number;
        low: number;
    };
}
export interface CostConfig extends AgentConfig {
    savingsThreshold: number;
    includePricingData: boolean;
    costOptimizationRules: any[];
    budgetAlerts: boolean;
}
export interface PerformanceConfig extends AgentConfig {
    metricsTimeRange: string;
    performanceThresholds: {
        cpu: number;
        memory: number;
        network: number;
        disk: number;
    };
    alertThresholds: any;
}
export interface ComplianceConfig extends AgentConfig {
    frameworks: string[];
    customControls: any[];
    reportingRequirements: any;
}
export interface AssessmentConfig {
    security: SecurityConfig;
    cost: CostConfig;
    performance: PerformanceConfig;
    compliance: ComplianceConfig;
    worker: WorkerConfig;
    reporting: {
        formats: string[];
        destinations: string[];
        schedule?: string;
    };
}
export interface ResourceInventory {
    accountId: string;
    region: string;
    service: string;
    resourceType: string;
    resources: any[];
    timestamp: Date;
    metadata?: any;
}
export interface ServiceClient {
    service: string;
    client: any;
    region: string;
    accountId: string;
}
export interface ScanProgress {
    taskId: string;
    accountId: string;
    totalServices: number;
    completedServices: number;
    currentService?: string;
    totalResources: number;
    scannedResources: number;
    errors: string[];
    startTime: Date;
    estimatedCompletion?: Date;
}
export interface AgentResult {
    agentType: string;
    accountId: string;
    executionTime: number;
    findings: Finding[];
    recommendations: Recommendation[];
    metadata?: any;
    error?: string;
}
export interface QueueMetrics {
    pendingTasks: number;
    runningTasks: number;
    completedTasks: number;
    failedTasks: number;
    averageExecutionTime: number;
    throughput: number;
}
export interface HealthStatus {
    status: 'healthy' | 'degraded' | 'unhealthy';
    timestamp: Date;
    components: {
        [key: string]: {
            status: 'healthy' | 'degraded' | 'unhealthy';
            message?: string;
            lastCheck: Date;
        };
    };
    metrics: QueueMetrics;
}
export type EventType = 'task.created' | 'task.started' | 'task.progress' | 'task.completed' | 'task.failed' | 'task.cancelled' | 'agent.started' | 'agent.completed' | 'agent.failed' | 'scan.started' | 'scan.progress' | 'scan.completed' | 'finding.created' | 'recommendation.created';
export interface SystemEvent {
    id: string;
    type: EventType;
    timestamp: Date;
    data: any;
    metadata?: any;
}
export interface EventHandler {
    eventType: EventType;
    handler: (event: SystemEvent) => Promise<void>;
}
export interface AWSService {
    name: string;
    displayName: string;
    regions: string[];
    resourceTypes: string[];
    enabled: boolean;
    priority: number;
}
export interface RegionInfo {
    code: string;
    name: string;
    enabled: boolean;
    services: string[];
}
export interface OrganizationInfo {
    id: string;
    masterAccountId: string;
    accounts: AWSAccount[];
    organizationalUnits: any[];
    policies: any[];
}
export interface BillingInfo {
    accountId: string;
    period: string;
    totalCost: number;
    serviceBreakdown: {
        [service: string]: number;
    };
    regionBreakdown: {
        [region: string]: number;
    };
    trends: {
        monthOverMonth: number;
        yearOverYear: number;
    };
}
