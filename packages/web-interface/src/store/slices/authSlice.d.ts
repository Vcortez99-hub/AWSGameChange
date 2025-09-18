export interface User {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'user' | 'viewer';
    avatar?: string;
    preferences: {
        theme: 'light' | 'dark' | 'auto';
        notifications: boolean;
        language: string;
    };
}
export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    loginAttempts: number;
    lastLoginAttempt: number | null;
}
export declare const loginUser: import("@reduxjs/toolkit").AsyncThunk<any, {
    email: string;
    password: string;
}, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const logoutUser: import("@reduxjs/toolkit").AsyncThunk<null, void, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const refreshToken: import("@reduxjs/toolkit").AsyncThunk<any, void, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const fetchUserProfile: import("@reduxjs/toolkit").AsyncThunk<any, void, import("@reduxjs/toolkit").AsyncThunkConfig>;
export declare const clearError: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"auth/clearError">, updateUserPreferences: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    theme: "light" | "dark" | "auto";
    notifications: boolean;
    language: string;
}>, "auth/updateUserPreferences">, resetLoginAttempts: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"auth/resetLoginAttempts">, setAuthenticated: import("@reduxjs/toolkit").ActionCreatorWithPayload<boolean, "auth/setAuthenticated">;
declare const _default: import("redux").Reducer<AuthState>;
export default _default;
