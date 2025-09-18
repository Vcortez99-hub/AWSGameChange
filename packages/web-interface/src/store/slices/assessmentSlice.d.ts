export interface Assessment {
    id: string;
    name: string;
    description: string;
    status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
    progress: number;
    createdAt: string;
    updatedAt: string;
    completedAt?: string;
    duration?: number;
    scope: {
        regions: string[];
        services: string[];
        accounts: string[];
    };
    configuration: {
        severity: ('low' | 'medium' | 'high' | 'critical')[];
        categories: string[];
        compliance: string[];
    };
    results?: {
        totalFindings: number;
        criticalFindings: number;
        highFindings: number;
        mediumFindings: number;
        lowFindings: number;
        complianceScore: number;
        securityScore: number;
    };
    metadata: {
        createdBy: string;
        tags: string[];
        version: string;
    };
}
export interface AssessmentTemplate {
    id: string;
    name: string;
    description: string;
    category: string;
    configuration: Assessment['configuration'];
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface AssessmentState {
    assessments: Assessment[];
    templates: AssessmentTemplate[];
    currentAssessment: Assessment | null;
    isLoading: boolean;
    isCreating: boolean;
    isRunning: boolean;
    error: string | null;
    filters: {
        status: string[];
        dateRange: {
            start: string | null;
            end: string | null;
        };
        search: string;
    };
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
    realTimeUpdates: boolean;
}
export declare const fetchAssessments: import("@reduxjs/toolkit").AsyncThunk<any, {
    page?: number;
    limit?: number;
    filters?: any;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchAssessmentById: import("@reduxjs/toolkit").AsyncThunk<any, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const createAssessment: import("@reduxjs/toolkit").AsyncThunk<any, Partial<Assessment>, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const runAssessment: import("@reduxjs/toolkit").AsyncThunk<any, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const cancelAssessment: import("@reduxjs/toolkit").AsyncThunk<any, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const deleteAssessment: import("@reduxjs/toolkit").AsyncThunk<string, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchTemplates: import("@reduxjs/toolkit").AsyncThunk<any, void, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const clearError: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"assessment/clearError">, setCurrentAssessment: import("@reduxjs/toolkit").ActionCreatorWithPayload<Assessment | null, "assessment/setCurrentAssessment">, updateAssessmentProgress: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    id: string;
    progress: number;
    status?: Assessment["status"];
}, "assessment/updateAssessmentProgress">, setFilters: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    status: string[];
    dateRange: {
        start: string | null;
        end: string | null;
    };
    search: string;
}>, "assessment/setFilters">, setPagination: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    page: number;
    limit: number;
    total: number;
}>, "assessment/setPagination">, toggleRealTimeUpdates: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"assessment/toggleRealTimeUpdates">, resetFilters: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"assessment/resetFilters">;
declare const _default: import("redux").Reducer<AssessmentState>;
export default _default;
