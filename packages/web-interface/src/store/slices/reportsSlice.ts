import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Types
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

// Initial state
const initialState: ReportsState = {
  reports: [],
  templates: [],
  currentReport: null,
  isLoading: false,
  isGenerating: false,
  error: null,
  filters: {
    type: [],
    status: [],
    dateRange: {
      start: null,
      end: null,
    },
    search: '',
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },
  analytics: {
    totalReports: 0,
    reportsThisMonth: 0,
    averageGenerationTime: 0,
    popularFormats: {},
    scheduledReports: 0,
    storageUsed: 0,
  },
};

// Async thunks
export const fetchReports = createAsyncThunk(
  'reports/fetchReports',
  async (params: { page?: number; limit?: number; filters?: any }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams({
        page: (params.page || 1).toString(),
        limit: (params.limit || 10).toString(),
        ...(params.filters && { filters: JSON.stringify(params.filters) }),
      });

      const response = await fetch(`/api/reports?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reports');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch reports');
    }
  }
);

export const fetchReportById = createAsyncThunk(
  'reports/fetchReportById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/reports/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch report');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch report');
    }
  }
);

export const generateReport = createAsyncThunk(
  'reports/generateReport',
  async (reportConfig: Partial<Report>, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(reportConfig),
      });

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to generate report');
    }
  }
);

export const scheduleReport = createAsyncThunk(
  'reports/scheduleReport',
  async (params: { reportId: string; schedule: Report['schedule'] }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/reports/${params.reportId}/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(params.schedule),
      });

      if (!response.ok) {
        throw new Error('Failed to schedule report');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to schedule report');
    }
  }
);

export const downloadReport = createAsyncThunk(
  'reports/downloadReport',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/reports/${id}/download`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to download report');
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : `report-${id}.pdf`;

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return { id, filename };
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to download report');
    }
  }
);

export const deleteReport = createAsyncThunk(
  'reports/deleteReport',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete report');
      }

      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete report');
    }
  }
);

export const fetchReportTemplates = createAsyncThunk(
  'reports/fetchReportTemplates',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/report-templates', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch report templates');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch report templates');
    }
  }
);

export const createReportTemplate = createAsyncThunk(
  'reports/createReportTemplate',
  async (template: Partial<ReportTemplate>, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/report-templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(template),
      });

      if (!response.ok) {
        throw new Error('Failed to create report template');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create report template');
    }
  }
);

export const fetchReportsAnalytics = createAsyncThunk(
  'reports/fetchReportsAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/reports/analytics', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reports analytics');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch reports analytics');
    }
  }
);

// Reports slice
const reportsSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentReport: (state, action: PayloadAction<Report | null>) => {
      state.currentReport = action.payload;
    },
    updateReportStatus: (state, action: PayloadAction<{ id: string; status: Report['status']; downloadUrl?: string }>) => {
      const report = state.reports.find(r => r.id === action.payload.id);
      if (report) {
        report.status = action.payload.status;
        if (action.payload.downloadUrl) {
          report.downloadUrl = action.payload.downloadUrl;
        }
        if (action.payload.status === 'completed') {
          report.completedAt = new Date().toISOString();
        }
      }
      if (state.currentReport?.id === action.payload.id) {
        state.currentReport.status = action.payload.status;
        if (action.payload.downloadUrl) {
          state.currentReport.downloadUrl = action.payload.downloadUrl;
        }
        if (action.payload.status === 'completed') {
          state.currentReport.completedAt = new Date().toISOString();
        }
      }
    },
    setFilters: (state, action: PayloadAction<Partial<ReportsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPagination: (state, action: PayloadAction<Partial<ReportsState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination = { ...initialState.pagination };
    },
  },
  extraReducers: (builder) => {
    // Fetch reports
    builder
      .addCase(fetchReports.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchReports.fulfilled, (state, action) => {
        state.isLoading = false;
        state.reports = action.payload.reports;
        state.pagination.total = action.payload.total;
        state.error = null;
      })
      .addCase(fetchReports.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch report by ID
    builder
      .addCase(fetchReportById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchReportById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentReport = action.payload;
        state.error = null;
      })
      .addCase(fetchReportById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Generate report
    builder
      .addCase(generateReport.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generateReport.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.reports.unshift(action.payload);
        state.currentReport = action.payload;
        state.error = null;
      })
      .addCase(generateReport.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload as string;
      });

    // Schedule report
    builder
      .addCase(scheduleReport.fulfilled, (state, action) => {
        const report = state.reports.find(r => r.id === action.payload.id);
        if (report) {
          report.schedule = action.payload.schedule;
        }
        if (state.currentReport?.id === action.payload.id) {
          state.currentReport.schedule = action.payload.schedule;
        }
      });

    // Download report
    builder
      .addCase(downloadReport.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Delete report
    builder
      .addCase(deleteReport.fulfilled, (state, action) => {
        state.reports = state.reports.filter(r => r.id !== action.payload);
        if (state.currentReport?.id === action.payload) {
          state.currentReport = null;
        }
      });

    // Fetch report templates
    builder
      .addCase(fetchReportTemplates.fulfilled, (state, action) => {
        state.templates = action.payload;
      });

    // Create report template
    builder
      .addCase(createReportTemplate.fulfilled, (state, action) => {
        state.templates.push(action.payload);
      });

    // Fetch reports analytics
    builder
      .addCase(fetchReportsAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      });
  },
});

export const {
  clearError,
  setCurrentReport,
  updateReportStatus,
  setFilters,
  setPagination,
  resetFilters,
} = reportsSlice.actions;

export default reportsSlice.reducer;