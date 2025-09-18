"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetFilters = exports.toggleRealTimeUpdates = exports.setPagination = exports.setFilters = exports.updateAssessmentProgress = exports.setCurrentAssessment = exports.clearError = exports.fetchTemplates = exports.deleteAssessment = exports.cancelAssessment = exports.runAssessment = exports.createAssessment = exports.fetchAssessmentById = exports.fetchAssessments = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
// Initial state
const initialState = {
    assessments: [],
    templates: [],
    currentAssessment: null,
    isLoading: false,
    isCreating: false,
    isRunning: false,
    error: null,
    filters: {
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
    realTimeUpdates: true,
};
// Async thunks
exports.fetchAssessments = (0, toolkit_1.createAsyncThunk)('assessment/fetchAssessments', async (params, { rejectWithValue }) => {
    try {
        const queryParams = new URLSearchParams({
            page: (params.page || 1).toString(),
            limit: (params.limit || 10).toString(),
            ...params.filters,
        });
        const response = await fetch(`/api/assessments?${queryParams}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch assessments');
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch assessments');
    }
});
exports.fetchAssessmentById = (0, toolkit_1.createAsyncThunk)('assessment/fetchAssessmentById', async (id, { rejectWithValue }) => {
    try {
        const response = await fetch(`/api/assessments/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch assessment');
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch assessment');
    }
});
exports.createAssessment = (0, toolkit_1.createAsyncThunk)('assessment/createAssessment', async (assessmentData, { rejectWithValue }) => {
    try {
        const response = await fetch('/api/assessments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
            body: JSON.stringify(assessmentData),
        });
        if (!response.ok) {
            throw new Error('Failed to create assessment');
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to create assessment');
    }
});
exports.runAssessment = (0, toolkit_1.createAsyncThunk)('assessment/runAssessment', async (id, { rejectWithValue }) => {
    try {
        const response = await fetch(`/api/assessments/${id}/run`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to run assessment');
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to run assessment');
    }
});
exports.cancelAssessment = (0, toolkit_1.createAsyncThunk)('assessment/cancelAssessment', async (id, { rejectWithValue }) => {
    try {
        const response = await fetch(`/api/assessments/${id}/cancel`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to cancel assessment');
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to cancel assessment');
    }
});
exports.deleteAssessment = (0, toolkit_1.createAsyncThunk)('assessment/deleteAssessment', async (id, { rejectWithValue }) => {
    try {
        const response = await fetch(`/api/assessments/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to delete assessment');
        }
        return id;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete assessment');
    }
});
exports.fetchTemplates = (0, toolkit_1.createAsyncThunk)('assessment/fetchTemplates', async (_, { rejectWithValue }) => {
    try {
        const response = await fetch('/api/assessment-templates', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch templates');
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch templates');
    }
});
// Assessment slice
const assessmentSlice = (0, toolkit_1.createSlice)({
    name: 'assessment',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        setCurrentAssessment: (state, action) => {
            state.currentAssessment = action.payload;
        },
        updateAssessmentProgress: (state, action) => {
            const assessment = state.assessments.find(a => a.id === action.payload.id);
            if (assessment) {
                assessment.progress = action.payload.progress;
                if (action.payload.status) {
                    assessment.status = action.payload.status;
                }
                assessment.updatedAt = new Date().toISOString();
            }
            if (state.currentAssessment?.id === action.payload.id) {
                state.currentAssessment.progress = action.payload.progress;
                if (action.payload.status) {
                    state.currentAssessment.status = action.payload.status;
                }
                state.currentAssessment.updatedAt = new Date().toISOString();
            }
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        setPagination: (state, action) => {
            state.pagination = { ...state.pagination, ...action.payload };
        },
        toggleRealTimeUpdates: (state) => {
            state.realTimeUpdates = !state.realTimeUpdates;
        },
        resetFilters: (state) => {
            state.filters = initialState.filters;
            state.pagination = { ...initialState.pagination };
        },
    },
    extraReducers: (builder) => {
        // Fetch assessments
        builder
            .addCase(exports.fetchAssessments.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
            .addCase(exports.fetchAssessments.fulfilled, (state, action) => {
            state.isLoading = false;
            state.assessments = action.payload.assessments;
            state.pagination.total = action.payload.total;
            state.error = null;
        })
            .addCase(exports.fetchAssessments.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });
        // Fetch assessment by ID
        builder
            .addCase(exports.fetchAssessmentById.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
            .addCase(exports.fetchAssessmentById.fulfilled, (state, action) => {
            state.isLoading = false;
            state.currentAssessment = action.payload;
            state.error = null;
        })
            .addCase(exports.fetchAssessmentById.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });
        // Create assessment
        builder
            .addCase(exports.createAssessment.pending, (state) => {
            state.isCreating = true;
            state.error = null;
        })
            .addCase(exports.createAssessment.fulfilled, (state, action) => {
            state.isCreating = false;
            state.assessments.unshift(action.payload);
            state.currentAssessment = action.payload;
            state.error = null;
        })
            .addCase(exports.createAssessment.rejected, (state, action) => {
            state.isCreating = false;
            state.error = action.payload;
        });
        // Run assessment
        builder
            .addCase(exports.runAssessment.pending, (state) => {
            state.isRunning = true;
            state.error = null;
        })
            .addCase(exports.runAssessment.fulfilled, (state, action) => {
            state.isRunning = false;
            const assessment = state.assessments.find(a => a.id === action.payload.id);
            if (assessment) {
                Object.assign(assessment, action.payload);
            }
            if (state.currentAssessment?.id === action.payload.id) {
                state.currentAssessment = action.payload;
            }
            state.error = null;
        })
            .addCase(exports.runAssessment.rejected, (state, action) => {
            state.isRunning = false;
            state.error = action.payload;
        });
        // Cancel assessment
        builder
            .addCase(exports.cancelAssessment.fulfilled, (state, action) => {
            const assessment = state.assessments.find(a => a.id === action.payload.id);
            if (assessment) {
                Object.assign(assessment, action.payload);
            }
            if (state.currentAssessment?.id === action.payload.id) {
                state.currentAssessment = action.payload;
            }
        });
        // Delete assessment
        builder
            .addCase(exports.deleteAssessment.fulfilled, (state, action) => {
            state.assessments = state.assessments.filter(a => a.id !== action.payload);
            if (state.currentAssessment?.id === action.payload) {
                state.currentAssessment = null;
            }
        });
        // Fetch templates
        builder
            .addCase(exports.fetchTemplates.fulfilled, (state, action) => {
            state.templates = action.payload;
        });
    },
});
_a = assessmentSlice.actions, exports.clearError = _a.clearError, exports.setCurrentAssessment = _a.setCurrentAssessment, exports.updateAssessmentProgress = _a.updateAssessmentProgress, exports.setFilters = _a.setFilters, exports.setPagination = _a.setPagination, exports.toggleRealTimeUpdates = _a.toggleRealTimeUpdates, exports.resetFilters = _a.resetFilters;
exports.default = assessmentSlice.reducer;
//# sourceMappingURL=assessmentSlice.js.map