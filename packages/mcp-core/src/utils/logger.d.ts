declare const logger: any;
export declare const logStream: {
    write: (message: string) => void;
};
export { logger };
export declare const logAWSOperation: (operation: string, accountId: string, region?: string, metadata?: any) => void;
export declare const logAssessmentProgress: (assessmentId: string, stage: string, progress: number, metadata?: any) => void;
export declare const logSecurityFinding: (severity: string, finding: string, resource: string, metadata?: any) => void;
export declare const logCostOptimization: (accountId: string, service: string, potentialSavings: number, recommendation: string) => void;
export declare const logPerformanceIssue: (resource: string, metric: string, value: number, threshold: number, recommendation: string) => void;
export declare const logError: (error: Error, context?: any) => void;
