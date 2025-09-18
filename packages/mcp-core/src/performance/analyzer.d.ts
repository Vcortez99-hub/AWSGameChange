import { AWSResource } from '../aws/resource-manager.js';
export interface PerformanceFinding {
    id: string;
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    title: string;
    description: string;
    resource: {
        id: string;
        type: string;
        service: string;
        region: string;
    };
    impact: string;
    remediation: string;
    references?: string[];
    tags?: string[];
    metadata?: any;
}
export interface PerformanceRule {
    id: string;
    name: string;
    description: string;
    category: string;
    resourceTypes: string[];
    evaluate: (resource: AWSResource) => PerformanceFinding | null;
}
export interface PerformanceMetrics {
    cpu: {
        average: number;
        maximum: number;
        p95: number;
    };
    memory: {
        average: number;
        maximum: number;
        p95: number;
    };
    network: {
        inbound: number;
        outbound: number;
        packets: number;
    };
    disk: {
        readOps: number;
        writeOps: number;
        readThroughput: number;
        writeThroughput: number;
    };
    latency?: {
        average: number;
        p95: number;
        p99: number;
    };
}
export declare class PerformanceAnalyzer {
    private rules;
    private metricsCache;
    constructor();
    private initializeRules;
    private getResourceMetrics;
    private getNetworkBaseline;
    analyzeResources(resources: AWSResource[]): Promise<PerformanceFinding[]>;
    analyze(options: {
        accountId: string;
        timeRange?: string;
    }): Promise<any>;
    getRules(): PerformanceRule[];
    getRulesByCategory(category: string): PerformanceRule[];
    generatePerformanceReport(accountId: string, timeRange?: string): Promise<any>;
}
