import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Types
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

// Initial state
const initialState: AssessmentState = {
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
export const fetchAssessments = createAsyncThunk(
  'assessment/fetchAssessments',
  async (params: { page?: number; limit?: number; filters?: any }, { rejectWithValue }) => {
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
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch assessments');
    }
  }
);

export const fetchAssessmentById = createAsyncThunk(
  'assessment/fetchAssessmentById',
  async (id: string, { rejectWithValue }) => {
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
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch assessment');
    }
  }
);

export const createAssessment = createAsyncThunk(
  'assessment/createAssessment',
  async (assessmentData: Partial<Assessment>, { rejectWithValue }) => {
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
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create assessment');
    }
  }
);

export const runAssessment = createAsyncThunk(
  'assessment/runAssessment',
  async (id: string, { rejectWithValue }) => {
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
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to run assessment');
    }
  }
);

export const cancelAssessment = createAsyncThunk(
  'assessment/cancelAssessment',
  async (id: string, { rejectWithValue }) => {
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
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to cancel assessment');
    }
  }
);

export const deleteAssessment = createAsyncThunk(
  'assessment/deleteAssessment',
  async (id: string, { rejectWithValue }) => {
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
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete assessment');
    }
  }
);

export const fetchTemplates = createAsyncThunk(
  'assessment/fetchTemplates',
  async (_, { rejectWithValue }) => {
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
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch templates');
    }
  }
);

// Assessment slice
const assessmentSlice = createSlice({
  name: 'assessment',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentAssessment: (state, action: PayloadAction<Assessment | null>) => {
      state.currentAssessment = action.payload;
    },
    updateAssessmentProgress: (state, action: PayloadAction<{ id: string; progress: number; status?: Assessment['status'] }>) => {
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
    setFilters: (state, action: PayloadAction<Partial<AssessmentState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setPagination: (state, action: PayloadAction<Partial<AssessmentState['pagination']>>) => {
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
      .addCase(fetchAssessments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAssessments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assessments = action.payload.assessments;
        state.pagination.total = action.payload.total;
        state.error = null;
      })
      .addCase(fetchAssessments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch assessment by ID
    builder
      .addCase(fetchAssessmentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAssessmentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentAssessment = action.payload;
        state.error = null;
      })
      .addCase(fetchAssessmentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create assessment
    builder
      .addCase(createAssessment.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createAssessment.fulfilled, (state, action) => {
        state.isCreating = false;
        state.assessments.unshift(action.payload);
        state.currentAssessment = action.payload;
        state.error = null;
      })
      .addCase(createAssessment.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload as string;
      });

    // Run assessment
    builder
      .addCase(runAssessment.pending, (state) => {
        state.isRunning = true;
        state.error = null;
      })
      .addCase(runAssessment.fulfilled, (state, action) => {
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
      .addCase(runAssessment.rejected, (state, action) => {
        state.isRunning = false;
        state.error = action.payload as string;
      });

    // Cancel assessment
    builder
      .addCase(cancelAssessment.fulfilled, (state, action) => {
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
      .addCase(deleteAssessment.fulfilled, (state, action) => {
        state.assessments = state.assessments.filter(a => a.id !== action.payload);
        if (state.currentAssessment?.id === action.payload) {
          state.currentAssessment = null;
        }
      });

    // Fetch templates
    builder
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.templates = action.payload;
      });
  },
});

export const {
  clearError,
  setCurrentAssessment,
  updateAssessmentProgress,
  setFilters,
  setPagination,
  toggleRealTimeUpdates,
  resetFilters,
} = assessmentSlice.actions;

export default assessmentSlice.reducer;