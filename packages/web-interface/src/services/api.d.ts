import { AxiosRequestConfig } from 'axios';
export interface ApiResponse<T = any> {
    data: T;
    message?: string;
    success: boolean;
}
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        limit: number;
    };
}
export interface ApiError {
    message: string;
    code?: string;
    details?: any;
}
declare class ApiService {
    private client;
    constructor();
    private setupInterceptors;
    private handleError;
    get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
    post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
    put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
    patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>;
    delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
    getPaginated<T>(url: string, params?: any): Promise<PaginatedResponse<T>>;
}
declare const apiService: ApiService;
export declare const authApi: {
    login: (credentials: {
        email: string;
        password: string;
    }) => Promise<{
        token: string;
        user: any;
    }>;
    logout: () => Promise<unknown>;
    refreshToken: () => Promise<{
        token: string;
    }>;
    getUserProfile: () => Promise<any>;
    updateProfile: (data: any) => Promise<any>;
    changePassword: (data: {
        currentPassword: string;
        newPassword: string;
    }) => Promise<unknown>;
};
export declare const assessmentsApi: {
    getAssessments: (params?: any) => Promise<PaginatedResponse<any>>;
    getAssessment: (id: string) => Promise<any>;
    createAssessment: (data: any) => Promise<any>;
    updateAssessment: (id: string, data: any) => Promise<any>;
    deleteAssessment: (id: string) => Promise<unknown>;
    runAssessment: (id: string) => Promise<any>;
    cancelAssessment: (id: string) => Promise<any>;
    getAssessmentResults: (id: string) => Promise<any>;
    getTemplates: () => Promise<any[]>;
    createTemplate: (data: any) => Promise<any>;
};
export declare const findingsApi: {
    getFindings: (params?: any) => Promise<PaginatedResponse<any>>;
    getFinding: (id: string) => Promise<any>;
    updateFinding: (id: string, data: any) => Promise<any>;
    updateFindingStatus: (id: string, status: string) => Promise<any>;
    assignFinding: (id: string, assigneeId: string) => Promise<any>;
    addComment: (id: string, comment: string) => Promise<any>;
    getComments: (id: string) => Promise<any[]>;
    bulkUpdate: (data: {
        findingIds: string[];
        action: string;
        value?: string;
    }) => Promise<unknown>;
    getStats: () => Promise<any>;
    exportFindings: (params?: any) => Promise<Blob>;
};
export declare const reportsApi: {
    getReports: (params?: any) => Promise<PaginatedResponse<any>>;
    getReport: (id: string) => Promise<any>;
    generateReport: (data: any) => Promise<any>;
    scheduleReport: (data: any) => Promise<any>;
    downloadReport: (id: string) => Promise<Blob>;
    deleteReport: (id: string) => Promise<unknown>;
    getTemplates: () => Promise<any[]>;
    createTemplate: (data: any) => Promise<any>;
    updateTemplate: (id: string, data: any) => Promise<any>;
    deleteTemplate: (id: string) => Promise<unknown>;
};
export declare const accountsApi: {
    getAccounts: (params?: any) => Promise<PaginatedResponse<any>>;
    getAccount: (id: string) => Promise<any>;
    addAccount: (data: any) => Promise<any>;
    updateAccount: (id: string, data: any) => Promise<any>;
    deleteAccount: (id: string) => Promise<unknown>;
    testConnection: (id: string) => Promise<any>;
    syncAccount: (id: string) => Promise<any>;
    getAccountResources: (id: string, params?: any) => Promise<PaginatedResponse<any>>;
};
export declare const complianceApi: {
    getFrameworks: () => Promise<any[]>;
    getFramework: (id: string) => Promise<any>;
    getControls: (frameworkId?: string) => Promise<any[]>;
    getControl: (id: string) => Promise<any>;
    getComplianceStatus: (params?: any) => Promise<any>;
    generateComplianceReport: (data: any) => Promise<any>;
};
export declare const analyticsApi: {
    getDashboardStats: () => Promise<any>;
    getTrendData: (params?: any) => Promise<any>;
    getComplianceMetrics: (params?: any) => Promise<any>;
    getSecurityMetrics: (params?: any) => Promise<any>;
    getCostMetrics: (params?: any) => Promise<any>;
    getCustomMetrics: (query: string) => Promise<any>;
};
export declare const adminApi: {
    getUsers: (params?: any) => Promise<PaginatedResponse<any>>;
    getUser: (id: string) => Promise<any>;
    createUser: (data: any) => Promise<any>;
    updateUser: (id: string, data: any) => Promise<any>;
    deleteUser: (id: string) => Promise<unknown>;
    getSettings: () => Promise<any>;
    updateSettings: (data: any) => Promise<any>;
    getSystemHealth: () => Promise<any>;
    getLogs: (params?: any) => Promise<PaginatedResponse<any>>;
};
export default apiService;
