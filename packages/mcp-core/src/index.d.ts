export declare class MCPAWSAssessmentServer {
    private server;
    private awsManager;
    private assessmentEngine;
    private reportGenerator;
    private securityAnalyzer;
    private costAnalyzer;
    private performanceAnalyzer;
    constructor();
    private setupHandlers;
    private handleScanAWSAccount;
    private handleGetAssessmentReport;
    private handleAnalyzeSecurity;
    private handleAnalyzeCosts;
    private handleAnalyzePerformance;
    private handleMultiAccountAssessment;
    start(): Promise<void>;
}
