"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetFilters = exports.setPagination = exports.setFilters = exports.updateReportStatus = exports.setCurrentReport = exports.clearError = exports.fetchReportsAnalytics = exports.createReportTemplate = exports.fetchReportTemplates = exports.deleteReport = exports.downloadReport = exports.scheduleReport = exports.generateReport = exports.fetchReportById = exports.fetchReports = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
// Initial state
const initialState = {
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
exports.fetchReports = (0, toolkit_1.createAsyncThunk)('reports/fetchReports', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch reports');
    }
});
exports.fetchReportById = (0, toolkit_1.createAsyncThunk)('reports/fetchReportById', async (id, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch report');
    }
});
exports.generateReport = (0, toolkit_1.createAsyncThunk)('reports/generateReport', async (reportConfig, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to generate report');
    }
});
exports.scheduleReport = (0, toolkit_1.createAsyncThunk)('reports/scheduleReport', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to schedule report');
    }
});
exports.downloadReport = (0, toolkit_1.createAsyncThunk)('reports/downloadReport', async (id, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to download report');
    }
});
exports.deleteReport = (0, toolkit_1.createAsyncThunk)('reports/deleteReport', async (id, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete report');
    }
});
exports.fetchReportTemplates = (0, toolkit_1.createAsyncThunk)('reports/fetchReportTemplates', async (_, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch report templates');
    }
});
exports.createReportTemplate = (0, toolkit_1.createAsyncThunk)('reports/createReportTemplate', async (template, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to create report template');
    }
});
exports.fetchReportsAnalytics = (0, toolkit_1.createAsyncThunk)('reports/fetchReportsAnalytics', async (_, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch reports analytics');
    }
});
// Reports slice
const reportsSlice = (0, toolkit_1.createSlice)({
    name: 'reports',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        setCurrentReport: (state, action) => {
            state.currentReport = action.payload;
        },
        updateReportStatus: (state, action) => {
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
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        setPagination: (state, action) => {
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
            .addCase(exports.fetchReports.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
            .addCase(exports.fetchReports.fulfilled, (state, action) => {
            state.isLoading = false;
            state.reports = action.payload.reports;
            state.pagination.total = action.payload.total;
            state.error = null;
        })
            .addCase(exports.fetchReports.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });
        // Fetch report by ID
        builder
            .addCase(exports.fetchReportById.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
            .addCase(exports.fetchReportById.fulfilled, (state, action) => {
            state.isLoading = false;
            state.currentReport = action.payload;
            state.error = null;
        })
            .addCase(exports.fetchReportById.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });
        // Generate report
        builder
            .addCase(exports.generateReport.pending, (state) => {
            state.isGenerating = true;
            state.error = null;
        })
            .addCase(exports.generateReport.fulfilled, (state, action) => {
            state.isGenerating = false;
            state.reports.unshift(action.payload);
            state.currentReport = action.payload;
            state.error = null;
        })
            .addCase(exports.generateReport.rejected, (state, action) => {
            state.isGenerating = false;
            state.error = action.payload;
        });
        // Schedule report
        builder
            .addCase(exports.scheduleReport.fulfilled, (state, action) => {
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
            .addCase(exports.downloadReport.rejected, (state, action) => {
            state.error = action.payload;
        });
        // Delete report
        builder
            .addCase(exports.deleteReport.fulfilled, (state, action) => {
            state.reports = state.reports.filter(r => r.id !== action.payload);
            if (state.currentReport?.id === action.payload) {
                state.currentReport = null;
            }
        });
        // Fetch report templates
        builder
            .addCase(exports.fetchReportTemplates.fulfilled, (state, action) => {
            state.templates = action.payload;
        });
        // Create report template
        builder
            .addCase(exports.createReportTemplate.fulfilled, (state, action) => {
            state.templates.push(action.payload);
        });
        // Fetch reports analytics
        builder
            .addCase(exports.fetchReportsAnalytics.fulfilled, (state, action) => {
            state.analytics = action.payload;
        });
    },
});
_a = reportsSlice.actions, exports.clearError = _a.clearError, exports.setCurrentReport = _a.setCurrentReport, exports.updateReportStatus = _a.updateReportStatus, exports.setFilters = _a.setFilters, exports.setPagination = _a.setPagination, exports.resetFilters = _a.resetFilters;
exports.default = reportsSlice.reducer;
//# sourceMappingURL=reportsSlice.js.map