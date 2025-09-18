import axios, { AxiosInstance, AxiosResponse } from 'axios';
import toast from 'react-hot-toast';

// Types
export interface Client {
  id: string;
  name: string;
  email: string;
  awsAccountId: string;
  region: string;
  createdAt: string;
  lastAnalysis?: string;
  status: 'active' | 'inactive';
}

export interface CostAnalysisRequest {
  clientId: string;
  dateRange: {
    start: string;
    end: string;
  };
  services?: string[];
  includeForecasting?: boolean;
  aiProvider?: 'openai' | 'anthropic';
}

export interface CostAnalysisResult {
  id: string;
  clientId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  totalCost: number;
  potentialSavings: number;
  insights: {
    summary: string;
    keyFindings: string[];
    recommendations: Recommendation[];
    alerts: Alert[];
  };
  serviceBreakdown: ServiceCost[];
  trends: CostTrend[];
  createdAt: string;
  completedAt?: string;
  error?: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: 'cost-optimization' | 'security' | 'performance' | 'reliability';
  priority: 'high' | 'medium' | 'low';
  estimatedSavings: number;
  effort: 'low' | 'medium' | 'high';
  timeline: string;
  implementation: {
    steps: string[];
    resources: string[];
    risks: string[];
  };
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  category: string;
  timestamp: string;
  resolved: boolean;
}

export interface ServiceCost {
  serviceName: string;
  cost: number;
  percentage: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  recommendations: string[];
}

export interface CostTrend {
  date: string;
  cost: number;
  forecast?: number;
  budget?: number;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export interface DashboardMetrics {
  totalCost: number;
  costTrend: 'increasing' | 'decreasing' | 'stable';
  potentialSavings: number;
  activeClients: number;
  runningAnalyses: number;
  recentAnalyses: CostAnalysisResult[];
}

class CostAnalyzerAPI {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    
    this.api = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
          toast.error('Sessão expirada. Faça login novamente.');
        } else if (error.response?.status >= 500) {
          toast.error('Erro interno do servidor. Tente novamente mais tarde.');
        } else if (error.code === 'ECONNABORTED') {
          toast.error('Timeout na requisição. Verifique sua conexão.');
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
    
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
    }
    
    return response.data;
  }

  async logout(): Promise<void> {
    localStorage.removeItem('auth_token');
    await this.api.post('/auth/logout');
  }

  async validateToken(token: string): Promise<any> {
    const response = await this.api.get('/auth/validate', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  }

  async refreshToken(): Promise<AuthResponse> {
    const response = await this.api.post('/auth/refresh');
    return response.data;
  }

  // Dashboard
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const response = await this.api.get<DashboardMetrics>('/dashboard/metrics');
    return response.data;
  }

  // Clients
  async getClients(): Promise<Client[]> {
    const response = await this.api.get<Client[]>('/clients');
    return response.data;
  }

  async getClient(id: string): Promise<Client> {
    const response = await this.api.get<Client>(`/clients/${id}`);
    return response.data;
  }

  async createClient(client: Omit<Client, 'id' | 'createdAt'>): Promise<Client> {
    const response = await this.api.post<Client>('/clients', client);
    return response.data;
  }

  async updateClient(id: string, updates: Partial<Client>): Promise<Client> {
    const response = await this.api.put<Client>(`/clients/${id}`, updates);
    return response.data;
  }

  async deleteClient(id: string): Promise<void> {
    await this.api.delete(`/clients/${id}`);
  }

  // Cost Analysis
  async startAnalysis(request: CostAnalysisRequest): Promise<{ analysisId: string }> {
    const response = await this.api.post<{ analysisId: string }>('/analysis/start', request);
    return response.data;
  }

  async getAnalysis(id: string): Promise<CostAnalysisResult> {
    const response = await this.api.get<CostAnalysisResult>(`/analysis/${id}`);
    return response.data;
  }

  async getAnalyses(clientId?: string, limit?: number): Promise<CostAnalysisResult[]> {
    const params = new URLSearchParams();
    if (clientId) params.append('clientId', clientId);
    if (limit) params.append('limit', limit.toString());
    
    const response = await this.api.get<CostAnalysisResult[]>(`/analysis?${params}`);
    return response.data;
  }

  async cancelAnalysis(id: string): Promise<void> {
    await this.api.post(`/analysis/${id}/cancel`);
  }

  async retryAnalysis(id: string): Promise<void> {
    await this.api.post(`/analysis/${id}/retry`);
  }

  // Batch Analysis
  async startBatchAnalysis(requests: CostAnalysisRequest[]): Promise<{ batchId: string; analysisIds: string[] }> {
    const response = await this.api.post<{ batchId: string; analysisIds: string[] }>('/analysis/batch', {
      analyses: requests,
    });
    return response.data;
  }

  async getBatchStatus(batchId: string): Promise<{
    batchId: string;
    status: string;
    completed: number;
    total: number;
    analyses: CostAnalysisResult[];
  }> {
    const response = await this.api.get(`/analysis/batch/${batchId}`);
    return response.data;
  }

  // Reports
  async generateReport(analysisId: string, format: 'json' | 'markdown' | 'html' = 'json'): Promise<any> {
    const response = await this.api.get(`/analysis/${analysisId}/report`, {
      params: { format },
      responseType: format === 'json' ? 'json' : 'text',
    });
    return response.data;
  }

  async downloadReport(analysisId: string, format: 'pdf' | 'excel' = 'pdf'): Promise<Blob> {
    const response = await this.api.get(`/analysis/${analysisId}/download`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  }

  // Recommendations
  async getRecommendations(analysisId: string): Promise<Recommendation[]> {
    const response = await this.api.get<Recommendation[]>(`/analysis/${analysisId}/recommendations`);
    return response.data;
  }

  async markRecommendationImplemented(recommendationId: string): Promise<void> {
    await this.api.post(`/recommendations/${recommendationId}/implemented`);
  }

  async dismissRecommendation(recommendationId: string, reason?: string): Promise<void> {
    await this.api.post(`/recommendations/${recommendationId}/dismiss`, { reason });
  }

  // Alerts
  async getAlerts(clientId?: string): Promise<Alert[]> {
    const params = clientId ? `?clientId=${clientId}` : '';
    const response = await this.api.get<Alert[]>(`/alerts${params}`);
    return response.data;
  }

  async markAlertResolved(alertId: string): Promise<void> {
    await this.api.post(`/alerts/${alertId}/resolve`);
  }

  // Health Check
  async healthCheck(): Promise<{ status: string; timestamp: string; version: string }> {
    const response = await this.api.get('/health');
    return response.data;
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  clearAuthToken(): void {
    localStorage.removeItem('auth_token');
  }
}

// Export the class for use in other modules
export { CostAnalyzerAPI };
export default CostAnalyzerAPI;

// Export utility functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatPercentage = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value / 100);
};

export const formatDate = (date: string | Date): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

export const getPriorityColor = (priority: string): 'error' | 'warning' | 'info' => {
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

export const getSeverityColor = (severity: string): 'error' | 'warning' | 'info' => {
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