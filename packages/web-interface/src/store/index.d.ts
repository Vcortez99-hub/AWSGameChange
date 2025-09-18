import { TypedUseSelectorHook } from 'react-redux';
export declare const store: import("@reduxjs/toolkit").EnhancedStore<{
    auth: import("./slices/authSlice").AuthState;
    assessment: import("./slices/assessmentSlice").AssessmentState;
    ui: import("./slices/uiSlice").UIState;
    findings: import("./slices/findingsSlice").FindingsState;
    reports: import("./slices/reportsSlice").ReportsState;
}, import("redux").UnknownAction, import("@reduxjs/toolkit").Tuple<[import("redux").StoreEnhancer<{
    dispatch: import("redux-thunk").ThunkDispatch<{
        auth: import("./slices/authSlice").AuthState;
        assessment: import("./slices/assessmentSlice").AssessmentState;
        ui: import("./slices/uiSlice").UIState;
        findings: import("./slices/findingsSlice").FindingsState;
        reports: import("./slices/reportsSlice").ReportsState;
    }, undefined, import("redux").UnknownAction>;
}>, import("redux").StoreEnhancer]>>;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export declare const useAppDispatch: () => import("redux-thunk").ThunkDispatch<{
    auth: import("./slices/authSlice").AuthState;
    assessment: import("./slices/assessmentSlice").AssessmentState;
    ui: import("./slices/uiSlice").UIState;
    findings: import("./slices/findingsSlice").FindingsState;
    reports: import("./slices/reportsSlice").ReportsState;
}, undefined, import("redux").UnknownAction> & import("redux").Dispatch<import("redux").UnknownAction>;
export declare const useAppSelector: TypedUseSelectorHook<RootState>;
export default store;
