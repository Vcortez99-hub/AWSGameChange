import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// Types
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

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        }
        return Promise.reject(this.handleError(error));
      }
    );
  }

  private handleError(error: any): ApiError {
    if (error.response) {
      return {
        message: error.response.data?.message || 'Erro na requisição',
        code: error.response.data?.code,
        details: error.response.data?.details,
      };
    } else if (error.request) {
      return {
        message: 'Erro de conexão com o servidor',
        code: 'NETWORK_ERROR',
      };
    } else {
      return {
        message: error.message || 'Erro desconhecido',
        code: 'UNKNOWN_ERROR',
      };
    }
  }

  // Generic HTTP methods
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<ApiResponse<T>>(url, config);
    return response.data.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<ApiResponse<T>>(url, data, config);
    return response.data.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data.data;
  }

  // Paginated requests
  async getPaginated<T>(url: string, params?: any): Promise<PaginatedResponse<T>> {
    const response = await this.client.get<PaginatedResponse<T>>(url, { params });
    return response.data;
  }
}

// Create API service instance
const apiService = new ApiService();

// Authentication API
export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    apiService.post<{ token: string; user: any }>('/auth/login', credentials),

  logout: () =>
    apiService.post('/auth/logout'),

  refreshToken: () =>
    apiService.post<{ token: string }>('/auth/refresh'),

  getUserProfile: () =>
    apiService.get<any>('/auth/profile'),

  updateProfile: (data: any) =>
    apiService.put<any>('/auth/profile', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiService.post('/auth/change-password', data),
};

// Assessments API
export const assessmentsApi = {
  getAssessments: (params?: any) =>
    apiService.getPaginated<any>('/assessments', params),

  getAssessment: (id: string) =>
    apiService.get<any>(`/assessments/${id}`),

  createAssessment: (data: any) =>
    apiService.post<any>('/assessments', data),

  updateAssessment: (id: string, data: any) =>
    apiService.put<any>(`/assessments/${id}`, data),

  deleteAssessment: (id: string) =>
    apiService.delete(`/assessments/${id}`),

  runAssessment: (id: string) =>
    apiService.post<any>(`/assessments/${id}/run`),

  cancelAssessment: (id: string) =>
    apiService.post<any>(`/assessments/${id}/cancel`),

  getAssessmentResults: (id: string) =>
    apiService.get<any>(`/assessments/${id}/results`),

  getTemplates: () =>
    apiService.get<any[]>('/assessments/templates'),

  createTemplate: (data: any) =>
    apiService.post<any>('/assessments/templates', data),
};

// Findings API
export const findingsApi = {
  getFindings: (params?: any) =>
    apiService.getPaginated<any>('/findings', params),

  getFinding: (id: string) =>
    apiService.get<any>(`/findings/${id}`),

  updateFinding: (id: string, data: any) =>
    apiService.put<any>(`/findings/${id}`, data),

  updateFindingStatus: (id: string, status: string) =>
    apiService.patch<any>(`/findings/${id}/status`, { status }),

  assignFinding: (id: string, assigneeId: string) =>
    apiService.patch<any>(`/findings/${id}/assign`, { assigneeId }),

  addComment: (id: string, comment: string) =>
    apiService.post<any>(`/findings/${id}/comments`, { comment }),

  getComments: (id: string) =>
    apiService.get<any[]>(`/findings/${id}/comments`),

  bulkUpdate: (data: { findingIds: string[]; action: string; value?: string }) =>
    apiService.post('/findings/bulk-update', data),

  getStats: () =>
    apiService.get<any>('/findings/stats'),

  exportFindings: (params?: any) =>
    apiService.get<Blob>('/findings/export', { 
      ...params, 
      responseType: 'blob' 
    } as any),
};

// Reports API
export const reportsApi = {
  getReports: (params?: any) =>
    apiService.getPaginated<any>('/reports', params),

  getReport: (id: string) =>
    apiService.get<any>(`/reports/${id}`),

  generateReport: (data: any) =>
    apiService.post<any>('/reports/generate', data),

  scheduleReport: (data: any) =>
    apiService.post<any>('/reports/schedule', data),

  downloadReport: (id: string) =>
    apiService.get<Blob>(`/reports/${id}/download`, { 
      responseType: 'blob' 
    } as any),

  deleteReport: (id: string) =>
    apiService.delete(`/reports/${id}`),

  getTemplates: () =>
    apiService.get<any[]>('/reports/templates'),

  createTemplate: (data: any) =>
    apiService.post<any>('/reports/templates', data),

  updateTemplate: (id: string, data: any) =>
    apiService.put<any>(`/reports/templates/${id}`, data),

  deleteTemplate: (id: string) =>
    apiService.delete(`/reports/templates/${id}`),
};

// AWS Accounts API
export const accountsApi = {
  getAccounts: (params?: any) =>
    apiService.getPaginated<any>('/accounts', params),

  getAccount: (id: string) =>
    apiService.get<any>(`/accounts/${id}`),

  addAccount: (data: any) =>
    apiService.post<any>('/accounts', data),

  updateAccount: (id: string, data: any) =>
    apiService.put<any>(`/accounts/${id}`, data),

  deleteAccount: (id: string) =>
    apiService.delete(`/accounts/${id}`),

  testConnection: (id: string) =>
    apiService.post<any>(`/accounts/${id}/test`),

  syncAccount: (id: string) =>
    apiService.post<any>(`/accounts/${id}/sync`),

  getAccountResources: (id: string, params?: any) =>
    apiService.getPaginated<any>(`/accounts/${id}/resources`, params),
};

// Compliance API
export const complianceApi = {
  getFrameworks: () =>
    apiService.get<any[]>('/compliance/frameworks'),

  getFramework: (id: string) =>
    apiService.get<any>(`/compliance/frameworks/${id}`),

  getControls: (frameworkId?: string) =>
    apiService.get<any[]>('/compliance/controls', { params: { frameworkId } }),

  getControl: (id: string) =>
    apiService.get<any>(`/compliance/controls/${id}`),

  getComplianceStatus: (params?: any) =>
    apiService.get<any>('/compliance/status', { params }),

  generateComplianceReport: (data: any) =>
    apiService.post<any>('/compliance/reports', data),
};

// Analytics API
export const analyticsApi = {
  getDashboardStats: () =>
    apiService.get<any>('/analytics/dashboard'),

  getTrendData: (params?: any) =>
    apiService.get<any>('/analytics/trends', { params }),

  getComplianceMetrics: (params?: any) =>
    apiService.get<any>('/analytics/compliance', { params }),

  getSecurityMetrics: (params?: any) =>
    apiService.get<any>('/analytics/security', { params }),

  getCostMetrics: (params?: any) =>
    apiService.get<any>('/analytics/costs', { params }),

  getCustomMetrics: (query: string) =>
    apiService.post<any>('/analytics/custom', { query }),
};

// Admin API
export const adminApi = {
  getUsers: (params?: any) =>
    apiService.getPaginated<any>('/admin/users', params),

  getUser: (id: string) =>
    apiService.get<any>(`/admin/users/${id}`),

  createUser: (data: any) =>
    apiService.post<any>('/admin/users', data),

  updateUser: (id: string, data: any) =>
    apiService.put<any>(`/admin/users/${id}`, data),

  deleteUser: (id: string) =>
    apiService.delete(`/admin/users/${id}`),

  getSettings: () =>
    apiService.get<any>('/admin/settings'),

  updateSettings: (data: any) =>
    apiService.put<any>('/admin/settings', data),

  getSystemHealth: () =>
    apiService.get<any>('/admin/health'),

  getLogs: (params?: any) =>
    apiService.getPaginated<any>('/admin/logs', params),
};

// Export the main API service
export default apiService;