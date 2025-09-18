import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

// Types
export interface Finding {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'acknowledged' | 'resolved' | 'false_positive' | 'suppressed';
  category: string;
  service: string;
  region: string;
  account: string;
  resource: {
    id: string;
    type: string;
    name: string;
    arn?: string;
    tags: Record<string, string>;
  };
  compliance: {
    frameworks: string[];
    controls: string[];
    requirements: string[];
  };
  remediation: {
    description: string;
    steps: string[];
    automation?: {
      available: boolean;
      scriptUrl?: string;
      estimatedTime?: number;
    };
    cost?: {
      estimated: number;
      currency: string;
    };
  };
  evidence: {
    screenshots?: string[];
    logs?: string[];
    configuration?: Record<string, any>;
    metadata?: Record<string, any>;
  };
  timeline: {
    discovered: string;
    firstSeen: string;
    lastSeen: string;
    resolved?: string;
  };
  assignee?: {
    id: string;
    name: string;
    email: string;
  };
  comments: Array<{
    id: string;
    author: string;
    content: string;
    timestamp: string;
    type: 'comment' | 'status_change' | 'assignment';
  }>;
  riskScore: number;
  cvss?: {
    version: string;
    score: number;
    vector: string;
  };
  references: Array<{
    title: string;
    url: string;
    type: 'documentation' | 'advisory' | 'patch' | 'tool';
  }>;
}

export interface FindingsState {
  findings: Finding[];
  currentFinding: Finding | null;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;
  filters: {
    severity: string[];
    status: string[];
    category: string[];
    service: string[];
    region: string[];
    account: string[];
    assignee: string[];
    dateRange: {
      start: string | null;
      end: string | null;
    };
    search: string;
    riskScore: {
      min: number;
      max: number;
    };
  };
  sorting: {
    field: keyof Finding | 'riskScore' | 'timeline.discovered';
    direction: 'asc' | 'desc';
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  groupBy: 'none' | 'severity' | 'category' | 'service' | 'status';
  selectedFindings: string[];
  bulkActions: {
    isProcessing: boolean;
    lastAction: string | null;
  };
  statistics: {
    totalFindings: number;
    bySeverity: Record<string, number>;
    byStatus: Record<string, number>;
    byCategory: Record<string, number>;
    byService: Record<string, number>;
    averageRiskScore: number;
    trendsData: Array<{
      date: string;
      count: number;
      severity: Record<string, number>;
    }>;
  };
}

// Initial state
const initialState: FindingsState = {
  findings: [],
  currentFinding: null,
  isLoading: false,
  isUpdating: false,
  error: null,
  filters: {
    severity: [],
    status: [],
    category: [],
    service: [],
    region: [],
    account: [],
    assignee: [],
    dateRange: {
      start: null,
      end: null,
    },
    search: '',
    riskScore: {
      min: 0,
      max: 10,
    },
  },
  sorting: {
    field: 'riskScore',
    direction: 'desc',
  },
  pagination: {
    page: 1,
    limit: 25,
    total: 0,
  },
  groupBy: 'none',
  selectedFindings: [],
  bulkActions: {
    isProcessing: false,
    lastAction: null,
  },
  statistics: {
    totalFindings: 0,
    bySeverity: {},
    byStatus: {},
    byCategory: {},
    byService: {},
    averageRiskScore: 0,
    trendsData: [],
  },
};

// Async thunks
export const fetchFindings = createAsyncThunk(
  'findings/fetchFindings',
  async (params: { 
    page?: number; 
    limit?: number; 
    filters?: any; 
    sorting?: any;
    assessmentId?: string;
  }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams({
        page: (params.page || 1).toString(),
        limit: (params.limit || 25).toString(),
        ...(params.assessmentId && { assessmentId: params.assessmentId }),
        ...(params.filters && { filters: JSON.stringify(params.filters) }),
        ...(params.sorting && { sorting: JSON.stringify(params.sorting) }),
      });

      const response = await fetch(`/api/findings?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch findings');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch findings');
    }
  }
);

export const fetchFindingById = createAsyncThunk(
  'findings/fetchFindingById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/findings/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch finding');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch finding');
    }
  }
);

export const updateFindingStatus = createAsyncThunk(
  'findings/updateFindingStatus',
  async (params: { id: string; status: Finding['status']; comment?: string }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/findings/${params.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          status: params.status,
          comment: params.comment,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update finding status');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to update finding status');
    }
  }
);

export const assignFinding = createAsyncThunk(
  'findings/assignFinding',
  async (params: { id: string; assigneeId: string; comment?: string }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/findings/${params.id}/assign`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          assigneeId: params.assigneeId,
          comment: params.comment,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to assign finding');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to assign finding');
    }
  }
);

export const addFindingComment = createAsyncThunk(
  'findings/addFindingComment',
  async (params: { id: string; content: string }, { rejectWithValue }) => {
    try {
      const response = await fetch(`/api/findings/${params.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          content: params.content,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add comment');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to add comment');
    }
  }
);

export const bulkUpdateFindings = createAsyncThunk(
  'findings/bulkUpdateFindings',
  async (params: { 
    findingIds: string[]; 
    action: 'status' | 'assign' | 'suppress';
    data: any;
  }, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/findings/bulk', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify({
          findingIds: params.findingIds,
          action: params.action,
          data: params.data,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to bulk update findings');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to bulk update findings');
    }
  }
);

export const fetchFindingsStatistics = createAsyncThunk(
  'findings/fetchFindingsStatistics',
  async (params: { assessmentId?: string; timeRange?: string }, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams({
        ...(params.assessmentId && { assessmentId: params.assessmentId }),
        ...(params.timeRange && { timeRange: params.timeRange }),
      });

      const response = await fetch(`/api/findings/statistics?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch findings statistics');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch findings statistics');
    }
  }
);

// Findings slice
const findingsSlice = createSlice({
  name: 'findings',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentFinding: (state, action: PayloadAction<Finding | null>) => {
      state.currentFinding = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<FindingsState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSorting: (state, action: PayloadAction<FindingsState['sorting']>) => {
      state.sorting = action.payload;
    },
    setPagination: (state, action: PayloadAction<Partial<FindingsState['pagination']>>) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    setGroupBy: (state, action: PayloadAction<FindingsState['groupBy']>) => {
      state.groupBy = action.payload;
    },
    toggleFindingSelection: (state, action: PayloadAction<string>) => {
      const findingId = action.payload;
      const index = state.selectedFindings.indexOf(findingId);
      if (index > -1) {
        state.selectedFindings.splice(index, 1);
      } else {
        state.selectedFindings.push(findingId);
      }
    },
    selectAllFindings: (state) => {
      state.selectedFindings = state.findings.map(f => f.id);
    },
    clearFindingSelection: (state) => {
      state.selectedFindings = [];
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination = { ...initialState.pagination };
      state.sorting = initialState.sorting;
      state.groupBy = initialState.groupBy;
    },
  },
  extraReducers: (builder) => {
    // Fetch findings
    builder
      .addCase(fetchFindings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFindings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.findings = action.payload.findings;
        state.pagination.total = action.payload.total;
        state.error = null;
      })
      .addCase(fetchFindings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch finding by ID
    builder
      .addCase(fetchFindingById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFindingById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentFinding = action.payload;
        state.error = null;
      })
      .addCase(fetchFindingById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update finding status
    builder
      .addCase(updateFindingStatus.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateFindingStatus.fulfilled, (state, action) => {
        state.isUpdating = false;
        const finding = state.findings.find(f => f.id === action.payload.id);
        if (finding) {
          Object.assign(finding, action.payload);
        }
        if (state.currentFinding?.id === action.payload.id) {
          state.currentFinding = action.payload;
        }
        state.error = null;
      })
      .addCase(updateFindingStatus.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });

    // Assign finding
    builder
      .addCase(assignFinding.fulfilled, (state, action) => {
        const finding = state.findings.find(f => f.id === action.payload.id);
        if (finding) {
          Object.assign(finding, action.payload);
        }
        if (state.currentFinding?.id === action.payload.id) {
          state.currentFinding = action.payload;
        }
      });

    // Add finding comment
    builder
      .addCase(addFindingComment.fulfilled, (state, action) => {
        const finding = state.findings.find(f => f.id === action.payload.findingId);
        if (finding) {
          finding.comments.push(action.payload.comment);
        }
        if (state.currentFinding?.id === action.payload.findingId) {
          state.currentFinding.comments.push(action.payload.comment);
        }
      });

    // Bulk update findings
    builder
      .addCase(bulkUpdateFindings.pending, (state) => {
        state.bulkActions.isProcessing = true;
        state.error = null;
      })
      .addCase(bulkUpdateFindings.fulfilled, (state, action) => {
        state.bulkActions.isProcessing = false;
        state.bulkActions.lastAction = action.payload.action;
        
        // Update findings in state
        action.payload.updatedFindings.forEach((updatedFinding: Finding) => {
          const index = state.findings.findIndex(f => f.id === updatedFinding.id);
          if (index > -1) {
            state.findings[index] = updatedFinding;
          }
        });
        
        // Clear selection after bulk action
        state.selectedFindings = [];
        state.error = null;
      })
      .addCase(bulkUpdateFindings.rejected, (state, action) => {
        state.bulkActions.isProcessing = false;
        state.error = action.payload as string;
      });

    // Fetch findings statistics
    builder
      .addCase(fetchFindingsStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      });
  },
});

export const {
  clearError,
  setCurrentFinding,
  setFilters,
  setSorting,
  setPagination,
  setGroupBy,
  toggleFindingSelection,
  selectAllFindings,
  clearFindingSelection,
  resetFilters,
} = findingsSlice.actions;

export default findingsSlice.reducer;