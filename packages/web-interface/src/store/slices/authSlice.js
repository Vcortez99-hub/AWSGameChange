"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.setAuthenticated = exports.resetLoginAttempts = exports.updateUserPreferences = exports.clearError = exports.fetchUserProfile = exports.refreshToken = exports.logoutUser = exports.loginUser = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
// Initial state
const initialState = {
    user: null,
    token: localStorage.getItem('auth_token'),
    isAuthenticated: false,
    isLoading: false,
    error: null,
    loginAttempts: 0,
    lastLoginAttempt: null,
};
// Async thunks
exports.loginUser = (0, toolkit_1.createAsyncThunk)('auth/loginUser', async (credentials, { rejectWithValue }) => {
    try {
        // Mock API call - replace with actual API
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
        });
        if (!response.ok) {
            throw new Error('Login failed');
        }
        const data = await response.json();
        // Store token in localStorage
        localStorage.setItem('auth_token', data.token);
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Login failed');
    }
});
exports.logoutUser = (0, toolkit_1.createAsyncThunk)('auth/logoutUser', async (_, { rejectWithValue }) => {
    try {
        // Mock API call - replace with actual API
        await fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        // Remove token from localStorage
        localStorage.removeItem('auth_token');
        return null;
    }
    catch (error) {
        // Even if logout fails on server, clear local storage
        localStorage.removeItem('auth_token');
        return rejectWithValue(error instanceof Error ? error.message : 'Logout failed');
    }
});
exports.refreshToken = (0, toolkit_1.createAsyncThunk)('auth/refreshToken', async (_, { rejectWithValue }) => {
    try {
        const response = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Token refresh failed');
        }
        const data = await response.json();
        localStorage.setItem('auth_token', data.token);
        return data;
    }
    catch (error) {
        localStorage.removeItem('auth_token');
        return rejectWithValue(error instanceof Error ? error.message : 'Token refresh failed');
    }
});
exports.fetchUserProfile = (0, toolkit_1.createAsyncThunk)('auth/fetchUserProfile', async (_, { rejectWithValue }) => {
    try {
        const response = await fetch('/api/auth/profile', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch user profile');
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch user profile');
    }
});
// Auth slice
const authSlice = (0, toolkit_1.createSlice)({
    name: 'auth',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        updateUserPreferences: (state, action) => {
            if (state.user) {
                state.user.preferences = { ...state.user.preferences, ...action.payload };
            }
        },
        resetLoginAttempts: (state) => {
            state.loginAttempts = 0;
            state.lastLoginAttempt = null;
        },
        setAuthenticated: (state, action) => {
            state.isAuthenticated = action.payload;
        },
    },
    extraReducers: (builder) => {
        // Login
        builder
            .addCase(exports.loginUser.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        })
            .addCase(exports.loginUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.isAuthenticated = true;
            state.error = null;
            state.loginAttempts = 0;
            state.lastLoginAttempt = null;
        })
            .addCase(exports.loginUser.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
            state.loginAttempts += 1;
            state.lastLoginAttempt = Date.now();
            state.isAuthenticated = false;
            state.user = null;
            state.token = null;
        });
        // Logout
        builder
            .addCase(exports.logoutUser.pending, (state) => {
            state.isLoading = true;
        })
            .addCase(exports.logoutUser.fulfilled, (state) => {
            state.isLoading = false;
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.error = null;
            state.loginAttempts = 0;
            state.lastLoginAttempt = null;
        })
            .addCase(exports.logoutUser.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
            // Still clear auth state even if logout failed
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
        });
        // Refresh token
        builder
            .addCase(exports.refreshToken.pending, (state) => {
            state.isLoading = true;
        })
            .addCase(exports.refreshToken.fulfilled, (state, action) => {
            state.isLoading = false;
            state.token = action.payload.token;
            state.user = action.payload.user;
            state.isAuthenticated = true;
            state.error = null;
        })
            .addCase(exports.refreshToken.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
        });
        // Fetch user profile
        builder
            .addCase(exports.fetchUserProfile.pending, (state) => {
            state.isLoading = true;
        })
            .addCase(exports.fetchUserProfile.fulfilled, (state, action) => {
            state.isLoading = false;
            state.user = action.payload;
            state.isAuthenticated = true;
            state.error = null;
        })
            .addCase(exports.fetchUserProfile.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        });
    },
});
_a = authSlice.actions, exports.clearError = _a.clearError, exports.updateUserPreferences = _a.updateUserPreferences, exports.resetLoginAttempts = _a.resetLoginAttempts, exports.setAuthenticated = _a.setAuthenticated;
exports.default = authSlice.reducer;
//# sourceMappingURL=authSlice.js.map