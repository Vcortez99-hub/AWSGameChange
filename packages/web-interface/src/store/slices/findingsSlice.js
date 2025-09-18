"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetFilters = exports.clearFindingSelection = exports.selectAllFindings = exports.toggleFindingSelection = exports.setGroupBy = exports.setPagination = exports.setSorting = exports.setFilters = exports.setCurrentFinding = exports.clearError = exports.fetchFindingsStatistics = exports.bulkUpdateFindings = exports.addFindingComment = exports.assignFinding = exports.updateFindingStatus = exports.fetchFindingById = exports.fetchFindings = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
// Initial state
const initialState = {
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
exports.fetchFindings = (0, toolkit_1.createAsyncThunk)('findings/fetchFindings', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch findings');
    }
});
exports.fetchFindingById = (0, toolkit_1.createAsyncThunk)('findings/fetchFindingById', async (id, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch finding');
    }
});
exports.updateFindingStatus = (0, toolkit_1.createAsyncThunk)('findings/updateFindingStatus', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to update finding status');
    }
});
exports.assignFinding = (0, toolkit_1.createAsyncThunk)('findings/assignFinding', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to assign finding');
    }
});
exports.addFindingComment = (0, toolkit_1.createAsyncThunk)('findings/addFindingComment', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to add comment');
    }
});
exports.bulkUpdateFindings = (0, toolkit_1.createAsyncThunk)('findings/bulkUpdateFindings', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to bulk update findings');
    }
});
exports.fetchFindingsStatistics = (0, toolkit_1.createAsyncThunk)('findings/fetchFindingsStatistics', async (params, { rejectWithValue }) => {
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
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch findings statistics');
    }
});
// Findings slice
const findingsSlice = (0, toolkit_1.createSlice)({
    name: 'findings',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        setCurrentFinding: (state, action) => {
            state.currentFinding = action.payload;
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        setSorting: (state, action) => {
            state.sorting = action.payload;
        },
        setPagination: (state, action) => {
            state.pagination = { ...state.pagination, ...action.payload };
        },
        setGroupBy: (state, action) => {
            state.groupBy = action.payload;
        },
        toggleFindingSelection: (state, action) => {
            const findingId = action.payload;
            const index = state.selectedFindings.indexOf(findingId);
            if (index > -1) {
                state.selectedFindings.splice(index, 1);
            }
            else {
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
            .addCase(exports.fetchFindings.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
            .addCase(exports.fetchFindings.fulfilled, (state, action) => {
            state.isLoading = false;
            state.findings = action.payload.findings;
            state.pagination.total = action.payload.total;
            state.error = null;
        })
            .addCase(exports.fetchFindings.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });
        // Fetch finding by ID
        builder
            .addCase(exports.fetchFindingById.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
            .addCase(exports.fetchFindingById.fulfilled, (state, action) => {
            state.isLoading = false;
            state.currentFinding = action.payload;
            state.error = null;
        })
            .addCase(exports.fetchFindingById.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });
        // Update finding status
        builder
            .addCase(exports.updateFindingStatus.pending, (state) => {
            state.isUpdating = true;
            state.error = null;
        })
            .addCase(exports.updateFindingStatus.fulfilled, (state, action) => {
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
            .addCase(exports.updateFindingStatus.rejected, (state, action) => {
            state.isUpdating = false;
            state.error = action.payload;
        });
        // Assign finding
        builder
            .addCase(exports.assignFinding.fulfilled, (state, action) => {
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
            .addCase(exports.addFindingComment.fulfilled, (state, action) => {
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
            .addCase(exports.bulkUpdateFindings.pending, (state) => {
            state.bulkActions.isProcessing = true;
            state.error = null;
        })
            .addCase(exports.bulkUpdateFindings.fulfilled, (state, action) => {
            state.bulkActions.isProcessing = false;
            state.bulkActions.lastAction = action.payload.action;
            // Update findings in state
            action.payload.updatedFindings.forEach((updatedFinding) => {
                const index = state.findings.findIndex(f => f.id === updatedFinding.id);
                if (index > -1) {
                    state.findings[index] = updatedFinding;
                }
            });
            // Clear selection after bulk action
            state.selectedFindings = [];
            state.error = null;
        })
            .addCase(exports.bulkUpdateFindings.rejected, (state, action) => {
            state.bulkActions.isProcessing = false;
            state.error = action.payload;
        });
        // Fetch findings statistics
        builder
            .addCase(exports.fetchFindingsStatistics.fulfilled, (state, action) => {
            state.statistics = action.payload;
        });
    },
});
_a = findingsSlice.actions, exports.clearError = _a.clearError, exports.setCurrentFinding = _a.setCurrentFinding, exports.setFilters = _a.setFilters, exports.setSorting = _a.setSorting, exports.setPagination = _a.setPagination, exports.setGroupBy = _a.setGroupBy, exports.toggleFindingSelection = _a.toggleFindingSelection, exports.selectAllFindings = _a.selectAllFindings, exports.clearFindingSelection = _a.clearFindingSelection, exports.resetFilters = _a.resetFilters;
exports.default = findingsSlice.reducer;
//# sourceMappingURL=findingsSlice.js.map