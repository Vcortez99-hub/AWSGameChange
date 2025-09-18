"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSeverityColor = exports.getPriorityColor = exports.formatDate = exports.formatPercentage = exports.formatCurrency = exports.CostAnalyzerAPI = void 0;
const axios_1 = __importDefault(require("axios"));
const react_hot_toast_1 = __importDefault(require("react-hot-toast"));
class CostAnalyzerAPI {
    api;
    baseURL;
    constructor() {
        this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        this.api = axios_1.default.create({
            baseURL: this.baseURL,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
        // Request interceptor to add auth token
        this.api.interceptors.request.use((config) => {
            const token = localStorage.getItem('auth_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        }, (error) => {
            return Promise.reject(error);
        });
        // Response interceptor for error handling
        this.api.interceptors.response.use((response) => response, (error) => {
            if (error.response?.status === 401) {
                localStorage.removeItem('auth_token');
                window.location.href = '/login';
                react_hot_toast_1.default.error('Sessão expirada. Faça login novamente.');
            }
            else if (error.response?.status >= 500) {
                react_hot_toast_1.default.error('Erro interno do servidor. Tente novamente mais tarde.');
            }
            else if (error.code === 'ECONNABORTED') {
                react_hot_toast_1.default.error('Timeout na requisição. Verifique sua conexão.');
            }
            return Promise.reject(error);
        });
    }
    // Authentication
    async login(email, password) {
        const response = await this.api.post('/auth/login', {
            email,
            password,
        });
        if (response.data.token) {
            localStorage.setItem('auth_token', response.data.token);
        }
        return response.data;
    }
    async logout() {
        localStorage.removeItem('auth_token');
        await this.api.post('/auth/logout');
    }
    async validateToken(token) {
        const response = await this.api.get('/auth/validate', {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    }
    async refreshToken() {
        const response = await this.api.post('/auth/refresh');
        return response.data;
    }
    // Dashboard
    async getDashboardMetrics() {
        const response = await this.api.get('/dashboard/metrics');
        return response.data;
    }
    // Clients
    async getClients() {
        const response = await this.api.get('/clients');
        return response.data;
    }
    async getClient(id) {
        const response = await this.api.get(`/clients/${id}`);
        return response.data;
    }
    async createClient(client) {
        const response = await this.api.post('/clients', client);
        return response.data;
    }
    async updateClient(id, updates) {
        const response = await this.api.put(`/clients/${id}`, updates);
        return response.data;
    }
    async deleteClient(id) {
        await this.api.delete(`/clients/${id}`);
    }
    // Cost Analysis
    async startAnalysis(request) {
        const response = await this.api.post('/analysis/start', request);
        return response.data;
    }
    async getAnalysis(id) {
        const response = await this.api.get(`/analysis/${id}`);
        return response.data;
    }
    async getAnalyses(clientId, limit) {
        const params = new URLSearchParams();
        if (clientId)
            params.append('clientId', clientId);
        if (limit)
            params.append('limit', limit.toString());
        const response = await this.api.get(`/analysis?${params}`);
        return response.data;
    }
    async cancelAnalysis(id) {
        await this.api.post(`/analysis/${id}/cancel`);
    }
    async retryAnalysis(id) {
        await this.api.post(`/analysis/${id}/retry`);
    }
    // Batch Analysis
    async startBatchAnalysis(requests) {
        const response = await this.api.post('/analysis/batch', {
            analyses: requests,
        });
        return response.data;
    }
    async getBatchStatus(batchId) {
        const response = await this.api.get(`/analysis/batch/${batchId}`);
        return response.data;
    }
    // Reports
    async generateReport(analysisId, format = 'json') {
        const response = await this.api.get(`/analysis/${analysisId}/report`, {
            params: { format },
            responseType: format === 'json' ? 'json' : 'text',
        });
        return response.data;
    }
    async downloadReport(analysisId, format = 'pdf') {
        const response = await this.api.get(`/analysis/${analysisId}/download`, {
            params: { format },
            responseType: 'blob',
        });
        return response.data;
    }
    // Recommendations
    async getRecommendations(analysisId) {
        const response = await this.api.get(`/analysis/${analysisId}/recommendations`);
        return response.data;
    }
    async markRecommendationImplemented(recommendationId) {
        await this.api.post(`/recommendations/${recommendationId}/implemented`);
    }
    async dismissRecommendation(recommendationId, reason) {
        await this.api.post(`/recommendations/${recommendationId}/dismiss`, { reason });
    }
    // Alerts
    async getAlerts(clientId) {
        const params = clientId ? `?clientId=${clientId}` : '';
        const response = await this.api.get(`/alerts${params}`);
        return response.data;
    }
    async markAlertResolved(alertId) {
        await this.api.post(`/alerts/${alertId}/resolve`);
    }
    // Health Check
    async healthCheck() {
        const response = await this.api.get('/health');
        return response.data;
    }
    // Utility methods
    isAuthenticated() {
        return !!localStorage.getItem('auth_token');
    }
    getAuthToken() {
        return localStorage.getItem('auth_token');
    }
    setAuthToken(token) {
        localStorage.setItem('auth_token', token);
    }
    clearAuthToken() {
        localStorage.removeItem('auth_token');
    }
}
exports.CostAnalyzerAPI = CostAnalyzerAPI;
exports.default = CostAnalyzerAPI;
// Export utility functions
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
};
exports.formatCurrency = formatCurrency;
const formatPercentage = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'percent',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    }).format(value / 100);
};
exports.formatPercentage = formatPercentage;
const formatDate = (date) => {
    return new Intl.DateTimeFormat('pt-BR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(date));
};
exports.formatDate = formatDate;
const getPriorityColor = (priority) => {
    switch (priority) {
        case 'high':
            return 'error';
        case 'medium':
            return 'warning';
        case 'low':
        default:
            return 'info';
    }
};
exports.getPriorityColor = getPriorityColor;
const getSeverityColor = (severity) => {
    switch (severity) {
        case 'critical':
            return 'error';
        case 'warning':
            return 'warning';
        case 'info':
        default:
            return 'info';
    }
};
exports.getSeverityColor = getSeverityColor;
//# sourceMappingURL=api.js.map