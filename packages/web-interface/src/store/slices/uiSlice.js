"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateLayout = exports.resetShortcuts = exports.updateShortcut = exports.clearRecentItems = exports.addRecentItem = exports.clearSearchHistory = exports.addSearchTerm = exports.clearBreadcrumbs = exports.addBreadcrumb = exports.setBreadcrumbs = exports.resetTableConfig = exports.updateTableConfig = exports.setDashboardRefreshInterval = exports.setDashboardAutoRefresh = exports.updateWidgetConfig = exports.toggleDashboardWidget = exports.updateDashboardWidgets = exports.updateDashboardLayout = exports.updatePreferences = exports.clearComponentLoading = exports.setComponentLoading = exports.setGlobalLoading = exports.updateModal = exports.closeAllModals = exports.closeModal = exports.openModal = exports.markNotificationAsRead = exports.clearNotifications = exports.removeNotification = exports.addNotification = exports.setSidebarWidth = exports.setSidebarCollapsed = exports.toggleSidebar = exports.setTheme = void 0;
const toolkit_1 = require("@reduxjs/toolkit");
// Initial state
const initialState = {
    theme: localStorage.getItem('theme') || 'auto',
    sidebarCollapsed: localStorage.getItem('sidebarCollapsed') === 'true',
    sidebarWidth: parseInt(localStorage.getItem('sidebarWidth') || '280'),
    notifications: [],
    modals: [],
    loading: {
        global: false,
        components: {},
    },
    layout: {
        headerHeight: 64,
        sidebarMinWidth: 240,
        sidebarMaxWidth: 400,
        contentPadding: 24,
    },
    preferences: {
        language: localStorage.getItem('language') || 'en',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        dateFormat: 'MM/dd/yyyy',
        timeFormat: '24h',
        currency: 'USD',
        autoRefresh: true,
        refreshInterval: 30000,
        soundEnabled: true,
        animationsEnabled: true,
        compactMode: false,
        showTooltips: true,
        keyboardShortcuts: true,
    },
    dashboard: {
        layout: 'grid',
        widgets: [
            {
                id: 'security-overview',
                type: 'security-overview',
                position: { x: 0, y: 0, w: 6, h: 4 },
                visible: true,
                config: {},
            },
            {
                id: 'recent-assessments',
                type: 'recent-assessments',
                position: { x: 6, y: 0, w: 6, h: 4 },
                visible: true,
                config: {},
            },
            {
                id: 'findings-chart',
                type: 'findings-chart',
                position: { x: 0, y: 4, w: 8, h: 6 },
                visible: true,
                config: {},
            },
            {
                id: 'compliance-status',
                type: 'compliance-status',
                position: { x: 8, y: 4, w: 4, h: 6 },
                visible: true,
                config: {},
            },
        ],
        refreshInterval: 30000,
        autoRefresh: true,
    },
    tables: {},
    breadcrumbs: [],
    searchHistory: JSON.parse(localStorage.getItem('searchHistory') || '[]'),
    recentItems: JSON.parse(localStorage.getItem('recentItems') || '[]'),
    shortcuts: [
        { key: 'ctrl+k', action: 'search', description: 'Open search', enabled: true },
        { key: 'ctrl+n', action: 'new-assessment', description: 'New assessment', enabled: true },
        { key: 'ctrl+r', action: 'refresh', description: 'Refresh data', enabled: true },
        { key: 'ctrl+/', action: 'help', description: 'Show help', enabled: true },
        { key: 'esc', action: 'close-modal', description: 'Close modal', enabled: true },
    ],
};
// UI slice
const uiSlice = (0, toolkit_1.createSlice)({
    name: 'ui',
    initialState,
    reducers: {
        // Theme
        setTheme: (state, action) => {
            state.theme = action.payload;
            localStorage.setItem('theme', action.payload);
        },
        // Sidebar
        toggleSidebar: (state) => {
            state.sidebarCollapsed = !state.sidebarCollapsed;
            localStorage.setItem('sidebarCollapsed', state.sidebarCollapsed.toString());
        },
        setSidebarCollapsed: (state, action) => {
            state.sidebarCollapsed = action.payload;
            localStorage.setItem('sidebarCollapsed', action.payload.toString());
        },
        setSidebarWidth: (state, action) => {
            const width = Math.max(state.layout.sidebarMinWidth, Math.min(state.layout.sidebarMaxWidth, action.payload));
            state.sidebarWidth = width;
            localStorage.setItem('sidebarWidth', width.toString());
        },
        // Notifications
        addNotification: (state, action) => {
            const notification = {
                ...action.payload,
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
                timestamp: new Date().toISOString(),
            };
            state.notifications.unshift(notification);
            // Auto-remove non-persistent notifications
            if (!notification.persistent) {
                setTimeout(() => {
                    // This would be handled by a middleware or effect in a real app
                }, notification.duration || 5000);
            }
        },
        removeNotification: (state, action) => {
            state.notifications = state.notifications.filter(n => n.id !== action.payload);
        },
        clearNotifications: (state) => {
            state.notifications = [];
        },
        markNotificationAsRead: (state, action) => {
            const notification = state.notifications.find(n => n.id === action.payload);
            if (notification) {
                // Add read status if needed
            }
        },
        // Modals
        openModal: (state, action) => {
            const modal = {
                ...action.payload,
                id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            };
            state.modals.push(modal);
        },
        closeModal: (state, action) => {
            state.modals = state.modals.filter(m => m.id !== action.payload);
        },
        closeAllModals: (state) => {
            state.modals = [];
        },
        updateModal: (state, action) => {
            const modal = state.modals.find(m => m.id === action.payload.id);
            if (modal) {
                Object.assign(modal, action.payload.data);
            }
        },
        // Loading
        setGlobalLoading: (state, action) => {
            state.loading.global = action.payload;
        },
        setComponentLoading: (state, action) => {
            state.loading.components[action.payload.component] = action.payload.loading;
        },
        clearComponentLoading: (state, action) => {
            delete state.loading.components[action.payload];
        },
        // Preferences
        updatePreferences: (state, action) => {
            state.preferences = { ...state.preferences, ...action.payload };
            // Save specific preferences to localStorage
            if (action.payload.language) {
                localStorage.setItem('language', action.payload.language);
            }
        },
        // Dashboard
        updateDashboardLayout: (state, action) => {
            state.dashboard.layout = action.payload;
        },
        updateDashboardWidgets: (state, action) => {
            state.dashboard.widgets = action.payload;
        },
        toggleDashboardWidget: (state, action) => {
            const widget = state.dashboard.widgets.find(w => w.id === action.payload);
            if (widget) {
                widget.visible = !widget.visible;
            }
        },
        updateWidgetConfig: (state, action) => {
            const widget = state.dashboard.widgets.find(w => w.id === action.payload.id);
            if (widget) {
                widget.config = { ...widget.config, ...action.payload.config };
            }
        },
        setDashboardAutoRefresh: (state, action) => {
            state.dashboard.autoRefresh = action.payload;
        },
        setDashboardRefreshInterval: (state, action) => {
            state.dashboard.refreshInterval = action.payload;
        },
        // Tables
        updateTableConfig: (state, action) => {
            const { tableId, config } = action.payload;
            state.tables[tableId] = { ...state.tables[tableId], ...config };
        },
        resetTableConfig: (state, action) => {
            delete state.tables[action.payload];
        },
        // Breadcrumbs
        setBreadcrumbs: (state, action) => {
            state.breadcrumbs = action.payload;
        },
        addBreadcrumb: (state, action) => {
            state.breadcrumbs.push(action.payload);
        },
        clearBreadcrumbs: (state) => {
            state.breadcrumbs = [];
        },
        // Search History
        addSearchTerm: (state, action) => {
            const term = action.payload.trim();
            if (term && !state.searchHistory.includes(term)) {
                state.searchHistory.unshift(term);
                state.searchHistory = state.searchHistory.slice(0, 10); // Keep only last 10
                localStorage.setItem('searchHistory', JSON.stringify(state.searchHistory));
            }
        },
        clearSearchHistory: (state) => {
            state.searchHistory = [];
            localStorage.removeItem('searchHistory');
        },
        // Recent Items
        addRecentItem: (state, action) => {
            const item = {
                ...action.payload,
                timestamp: new Date().toISOString(),
            };
            // Remove existing item if present
            state.recentItems = state.recentItems.filter(i => i.id !== item.id);
            // Add to beginning
            state.recentItems.unshift(item);
            // Keep only last 20 items
            state.recentItems = state.recentItems.slice(0, 20);
            localStorage.setItem('recentItems', JSON.stringify(state.recentItems));
        },
        clearRecentItems: (state) => {
            state.recentItems = [];
            localStorage.removeItem('recentItems');
        },
        // Shortcuts
        updateShortcut: (state, action) => {
            const shortcut = state.shortcuts.find(s => s.key === action.payload.key);
            if (shortcut) {
                shortcut.enabled = action.payload.enabled;
            }
        },
        resetShortcuts: (state) => {
            state.shortcuts = initialState.shortcuts;
        },
        // Layout
        updateLayout: (state, action) => {
            state.layout = { ...state.layout, ...action.payload };
        },
    },
});
_a = uiSlice.actions, 
// Theme
exports.setTheme = _a.setTheme, 
// Sidebar
exports.toggleSidebar = _a.toggleSidebar, exports.setSidebarCollapsed = _a.setSidebarCollapsed, exports.setSidebarWidth = _a.setSidebarWidth, 
// Notifications
exports.addNotification = _a.addNotification, exports.removeNotification = _a.removeNotification, exports.clearNotifications = _a.clearNotifications, exports.markNotificationAsRead = _a.markNotificationAsRead, 
// Modals
exports.openModal = _a.openModal, exports.closeModal = _a.closeModal, exports.closeAllModals = _a.closeAllModals, exports.updateModal = _a.updateModal, 
// Loading
exports.setGlobalLoading = _a.setGlobalLoading, exports.setComponentLoading = _a.setComponentLoading, exports.clearComponentLoading = _a.clearComponentLoading, 
// Preferences
exports.updatePreferences = _a.updatePreferences, 
// Dashboard
exports.updateDashboardLayout = _a.updateDashboardLayout, exports.updateDashboardWidgets = _a.updateDashboardWidgets, exports.toggleDashboardWidget = _a.toggleDashboardWidget, exports.updateWidgetConfig = _a.updateWidgetConfig, exports.setDashboardAutoRefresh = _a.setDashboardAutoRefresh, exports.setDashboardRefreshInterval = _a.setDashboardRefreshInterval, 
// Tables
exports.updateTableConfig = _a.updateTableConfig, exports.resetTableConfig = _a.resetTableConfig, 
// Breadcrumbs
exports.setBreadcrumbs = _a.setBreadcrumbs, exports.addBreadcrumb = _a.addBreadcrumb, exports.clearBreadcrumbs = _a.clearBreadcrumbs, 
// Search History
exports.addSearchTerm = _a.addSearchTerm, exports.clearSearchHistory = _a.clearSearchHistory, 
// Recent Items
exports.addRecentItem = _a.addRecentItem, exports.clearRecentItems = _a.clearRecentItems, 
// Shortcuts
exports.updateShortcut = _a.updateShortcut, exports.resetShortcuts = _a.resetShortcuts, 
// Layout
exports.updateLayout = _a.updateLayout;
exports.default = uiSlice.reducer;
//# sourceMappingURL=uiSlice.js.map