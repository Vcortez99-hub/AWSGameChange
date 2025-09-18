export interface Finding {
    id: string;
    title: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'open' | 'acknowledged' | 'resolved' | 'false_positive' | 'suppressed';
    category: string;
    service: string;
    region: string;
    account: string;
    resource: {
        id: string;
        type: string;
        name: string;
        arn?: string;
        tags: Record<string, string>;
    };
    compliance: {
        frameworks: string[];
        controls: string[];
        requirements: string[];
    };
    remediation: {
        description: string;
        steps: string[];
        automation?: {
            available: boolean;
            scriptUrl?: string;
            estimatedTime?: number;
        };
        cost?: {
            estimated: number;
            currency: string;
        };
    };
    evidence: {
        screenshots?: string[];
        logs?: string[];
        configuration?: Record<string, any>;
        metadata?: Record<string, any>;
    };
    timeline: {
        discovered: string;
        firstSeen: string;
        lastSeen: string;
        resolved?: string;
    };
    assignee?: {
        id: string;
        name: string;
        email: string;
    };
    comments: Array<{
        id: string;
        author: string;
        content: string;
        timestamp: string;
        type: 'comment' | 'status_change' | 'assignment';
    }>;
    riskScore: number;
    cvss?: {
        version: string;
        score: number;
        vector: string;
    };
    references: Array<{
        title: string;
        url: string;
        type: 'documentation' | 'advisory' | 'patch' | 'tool';
    }>;
}
export interface FindingsState {
    findings: Finding[];
    currentFinding: Finding | null;
    isLoading: boolean;
    isUpdating: boolean;
    error: string | null;
    filters: {
        severity: string[];
        status: string[];
        category: string[];
        service: string[];
        region: string[];
        account: string[];
        assignee: string[];
        dateRange: {
            start: string | null;
            end: string | null;
        };
        search: string;
        riskScore: {
            min: number;
            max: number;
        };
    };
    sorting: {
        field: keyof Finding | 'riskScore' | 'timeline.discovered';
        direction: 'asc' | 'desc';
    };
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
    groupBy: 'none' | 'severity' | 'category' | 'service' | 'status';
    selectedFindings: string[];
    bulkActions: {
        isProcessing: boolean;
        lastAction: string | null;
    };
    statistics: {
        totalFindings: number;
        bySeverity: Record<string, number>;
        byStatus: Record<string, number>;
        byCategory: Record<string, number>;
        byService: Record<string, number>;
        averageRiskScore: number;
        trendsData: Array<{
            date: string;
            count: number;
            severity: Record<string, number>;
        }>;
    };
}
export declare const fetchFindings: import("@reduxjs/toolkit").AsyncThunk<any, {
    page?: number;
    limit?: number;
    filters?: any;
    sorting?: any;
    assessmentId?: string;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchFindingById: import("@reduxjs/toolkit").AsyncThunk<any, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const updateFindingStatus: import("@reduxjs/toolkit").AsyncThunk<any, {
    id: string;
    status: Finding["status"];
    comment?: string;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const assignFinding: import("@reduxjs/toolkit").AsyncThunk<any, {
    id: string;
    assigneeId: string;
    comment?: string;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const addFindingComment: import("@reduxjs/toolkit").AsyncThunk<any, {
    id: string;
    content: string;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const bulkUpdateFindings: import("@reduxjs/toolkit").AsyncThunk<any, {
    findingIds: string[];
    action: "status" | "assign" | "suppress";
    data: any;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchFindingsStatistics: import("@reduxjs/toolkit").AsyncThunk<any, {
    assessmentId?: string;
    timeRange?: string;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const clearError: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"findings/clearError">, setCurrentFinding: import("@reduxjs/toolkit").ActionCreatorWithPayload<Finding | null, "findings/setCurrentFinding">, setFilters: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    severity: string[];
    status: string[];
    category: string[];
    service: string[];
    region: string[];
    account: string[];
    assignee: string[];
    dateRange: {
        start: string | null;
        end: string | null;
    };
    search: string;
    riskScore: {
        min: number;
        max: number;
    };
}>, "findings/setFilters">, setSorting: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    field: keyof Finding | "riskScore" | "timeline.discovered";
    direction: "asc" | "desc";
}, "findings/setSorting">, setPagination: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    page: number;
    limit: number;
    total: number;
}>, "findings/setPagination">, setGroupBy: import("@reduxjs/toolkit").ActionCreatorWithPayload<"service" | "status" | "category" | "severity" | "none", "findings/setGroupBy">, toggleFindingSelection: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "findings/toggleFindingSelection">, selectAllFindings: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"findings/selectAllFindings">, clearFindingSelection: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"findings/clearFindingSelection">, resetFilters: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"findings/resetFilters">;
declare const _default: import("redux").Reducer<FindingsState>;
export default _default;
