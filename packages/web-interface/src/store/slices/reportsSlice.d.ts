export interface Report {
    id: string;
    name: string;
    description: string;
    type: 'executive' | 'technical' | 'compliance' | 'trend' | 'custom';
    format: 'pdf' | 'html' | 'json' | 'csv' | 'xlsx';
    status: 'generating' | 'completed' | 'failed' | 'scheduled';
    createdAt: string;
    completedAt?: string;
    size?: number;
    downloadUrl?: string;
    expiresAt?: string;
    configuration: {
        assessmentIds: string[];
        dateRange: {
            start: string;
            end: string;
        };
        filters: {
            severity: string[];
            status: string[];
            category: string[];
            service: string[];
            region: string[];
        };
        sections: {
            executiveSummary: boolean;
            findings: boolean;
            recommendations: boolean;
            compliance: boolean;
            trends: boolean;
            appendix: boolean;
        };
        branding: {
            logo?: string;
            companyName?: string;
            customColors?: {
                primary: string;
                secondary: string;
            };
        };
    };
    metadata: {
        createdBy: string;
        version: string;
        tags: string[];
    };
    schedule?: {
        enabled: boolean;
        frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
        dayOfWeek?: number;
        dayOfMonth?: number;
        time: string;
        timezone: string;
        nextRun?: string;
        recipients: string[];
    };
}
export interface ReportTemplate {
    id: string;
    name: string;
    description: string;
    type: Report['type'];
    configuration: Partial<Report['configuration']>;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface ReportsState {
    reports: Report[];
    templates: ReportTemplate[];
    currentReport: Report | null;
    isLoading: boolean;
    isGenerating: boolean;
    error: string | null;
    filters: {
        type: string[];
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
    analytics: {
        totalReports: number;
        reportsThisMonth: number;
        averageGenerationTime: number;
        popularFormats: Record<string, number>;
        scheduledReports: number;
        storageUsed: number;
    };
}
export declare const fetchReports: import("@reduxjs/toolkit").AsyncThunk<any, {
    page?: number;
    limit?: number;
    filters?: any;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchReportById: import("@reduxjs/toolkit").AsyncThunk<any, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const generateReport: import("@reduxjs/toolkit").AsyncThunk<any, Partial<Report>, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const scheduleReport: import("@reduxjs/toolkit").AsyncThunk<any, {
    reportId: string;
    schedule: Report["schedule"];
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const downloadReport: import("@reduxjs/toolkit").AsyncThunk<{
    id: string;
    filename: string;
}, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const deleteReport: import("@reduxjs/toolkit").AsyncThunk<string, string, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchReportTemplates: import("@reduxjs/toolkit").AsyncThunk<any, void, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const createReportTemplate: import("@reduxjs/toolkit").AsyncThunk<any, Partial<ReportTemplate>, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchReportsAnalytics: import("@reduxjs/toolkit").AsyncThunk<any, void, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const clearError: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"reports/clearError">, setCurrentReport: import("@reduxjs/toolkit").ActionCreatorWithPayload<Report | null, "reports/setCurrentReport">, updateReportStatus: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    id: string;
    status: Report["status"];
    downloadUrl?: string;
}, "reports/updateReportStatus">, setFilters: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    type: string[];
    status: string[];
    dateRange: {
        start: string | null;
        end: string | null;
    };
    search: string;
}>, "reports/setFilters">, setPagination: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    page: number;
    limit: number;
    total: number;
}>, "reports/setPagination">, resetFilters: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"reports/resetFilters">;
declare const _default: import("redux").Reducer<ReportsState>;
export default _default;
