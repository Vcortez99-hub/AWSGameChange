"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminApi = exports.analyticsApi = exports.complianceApi = exports.accountsApi = exports.reportsApi = exports.findingsApi = exports.assessmentsApi = exports.authApi = void 0;
const axios_1 = __importDefault(require("axios"));
// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
class ApiService {
    client;
    constructor() {
        this.client = axios_1.default.create({
            baseURL: API_BASE_URL,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
        this.setupInterceptors();
    }
    setupInterceptors() {
        // Request interceptor
        this.client.interceptors.request.use((config) => {
            const token = localStorage.getItem('authToken');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        }, (error) => {
            return Promise.reject(error);
        });
        // Response interceptor
        this.client.interceptors.response.use((response) => {
            return response;
        }, (error) => {
            if (error.response?.status === 401) {
                // Token expired or invalid
                localStorage.removeItem('authToken');
                window.location.href = '/login';
            }
            return Promise.reject(this.handleError(error));
        });
    }
    handleError(error) {
        if (error.response) {
            return {
                message: error.response.data?.message || 'Erro na requisição',
                code: error.response.data?.code,
                details: error.response.data?.details,
            };
        }
        else if (error.request) {
            return {
                message: 'Erro de conexão com o servidor',
                code: 'NETWORK_ERROR',
            };
        }
        else {
            return {
                message: error.message || 'Erro desconhecido',
                code: 'UNKNOWN_ERROR',
            };
        }
    }
    // Generic HTTP methods
    async get(url, config) {
        const response = await this.client.get(url, config);
        return response.data.data;
    }
    async post(url, data, config) {
        const response = await this.client.post(url, data, config);
        return response.data.data;
    }
    async put(url, data, config) {
        const response = await this.client.put(url, data, config);
        return response.data.data;
    }
    async patch(url, data, config) {
        const response = await this.client.patch(url, data, config);
        return response.data.data;
    }
    async delete(url, config) {
        const response = await this.client.delete(url, config);
        return response.data.data;
    }
    // Paginated requests
    async getPaginated(url, params) {
        const response = await this.client.get(url, { params });
        return response.data;
    }
}
// Create API service instance
const apiService = new ApiService();
// Authentication API
exports.authApi = {
    login: (credentials) => apiService.post('/auth/login', credentials),
    logout: () => apiService.post('/auth/logout'),
    refreshToken: () => apiService.post('/auth/refresh'),
    getUserProfile: () => apiService.get('/auth/profile'),
    updateProfile: (data) => apiService.put('/auth/profile', data),
    changePassword: (data) => apiService.post('/auth/change-password', data),
};
// Assessments API
exports.assessmentsApi = {
    getAssessments: (params) => apiService.getPaginated('/assessments', params),
    getAssessment: (id) => apiService.get(`/assessments/${id}`),
    createAssessment: (data) => apiService.post('/assessments', data),
    updateAssessment: (id, data) => apiService.put(`/assessments/${id}`, data),
    deleteAssessment: (id) => apiService.delete(`/assessments/${id}`),
    runAssessment: (id) => apiService.post(`/assessments/${id}/run`),
    cancelAssessment: (id) => apiService.post(`/assessments/${id}/cancel`),
    getAssessmentResults: (id) => apiService.get(`/assessments/${id}/results`),
    getTemplates: () => apiService.get('/assessments/templates'),
    createTemplate: (data) => apiService.post('/assessments/templates', data),
};
// Findings API
exports.findingsApi = {
    getFindings: (params) => apiService.getPaginated('/findings', params),
    getFinding: (id) => apiService.get(`/findings/${id}`),
    updateFinding: (id, data) => apiService.put(`/findings/${id}`, data),
    updateFindingStatus: (id, status) => apiService.patch(`/findings/${id}/status`, { status }),
    assignFinding: (id, assigneeId) => apiService.patch(`/findings/${id}/assign`, { assigneeId }),
    addComment: (id, comment) => apiService.post(`/findings/${id}/comments`, { comment }),
    getComments: (id) => apiService.get(`/findings/${id}/comments`),
    bulkUpdate: (data) => apiService.post('/findings/bulk-update', data),
    getStats: () => apiService.get('/findings/stats'),
    exportFindings: (params) => apiService.get('/findings/export', {
        ...params,
        responseType: 'blob'
    }),
};
// Reports API
exports.reportsApi = {
    getReports: (params) => apiService.getPaginated('/reports', params),
    getReport: (id) => apiService.get(`/reports/${id}`),
    generateReport: (data) => apiService.post('/reports/generate', data),
    scheduleReport: (data) => apiService.post('/reports/schedule', data),
    downloadReport: (id) => apiService.get(`/reports/${id}/download`, {
        responseType: 'blob'
    }),
    deleteReport: (id) => apiService.delete(`/reports/${id}`),
    getTemplates: () => apiService.get('/reports/templates'),
    createTemplate: (data) => apiService.post('/reports/templates', data),
    updateTemplate: (id, data) => apiService.put(`/reports/templates/${id}`, data),
    deleteTemplate: (id) => apiService.delete(`/reports/templates/${id}`),
};
// AWS Accounts API
exports.accountsApi = {
    getAccounts: (params) => apiService.getPaginated('/accounts', params),
    getAccount: (id) => apiService.get(`/accounts/${id}`),
    addAccount: (data) => apiService.post('/accounts', data),
    updateAccount: (id, data) => apiService.put(`/accounts/${id}`, data),
    deleteAccount: (id) => apiService.delete(`/accounts/${id}`),
    testConnection: (id) => apiService.post(`/accounts/${id}/test`),
    syncAccount: (id) => apiService.post(`/accounts/${id}/sync`),
    getAccountResources: (id, params) => apiService.getPaginated(`/accounts/${id}/resources`, params),
};
// Compliance API
exports.complianceApi = {
    getFrameworks: () => apiService.get('/compliance/frameworks'),
    getFramework: (id) => apiService.get(`/compliance/frameworks/${id}`),
    getControls: (frameworkId) => apiService.get('/compliance/controls', { params: { frameworkId } }),
    getControl: (id) => apiService.get(`/compliance/controls/${id}`),
    getComplianceStatus: (params) => apiService.get('/compliance/status', { params }),
    generateComplianceReport: (data) => apiService.post('/compliance/reports', data),
};
// Analytics API
exports.analyticsApi = {
    getDashboardStats: () => apiService.get('/analytics/dashboard'),
    getTrendData: (params) => apiService.get('/analytics/trends', { params }),
    getComplianceMetrics: (params) => apiService.get('/analytics/compliance', { params }),
    getSecurityMetrics: (params) => apiService.get('/analytics/security', { params }),
    getCostMetrics: (params) => apiService.get('/analytics/costs', { params }),
    getCustomMetrics: (query) => apiService.post('/analytics/custom', { query }),
};
// Admin API
exports.adminApi = {
    getUsers: (params) => apiService.getPaginated('/admin/users', params),
    getUser: (id) => apiService.get(`/admin/users/${id}`),
    createUser: (data) => apiService.post('/admin/users', data),
    updateUser: (id, data) => apiService.put(`/admin/users/${id}`, data),
    deleteUser: (id) => apiService.delete(`/admin/users/${id}`),
    getSettings: () => apiService.get('/admin/settings'),
    updateSettings: (data) => apiService.put('/admin/settings', data),
    getSystemHealth: () => apiService.get('/admin/health'),
    getLogs: (params) => apiService.getPaginated('/admin/logs', params),
};
// Export the main API service
exports.default = apiService;
//# sourceMappingURL=api.js.map