export interface Notification {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    timestamp: string;
    duration?: number;
    persistent?: boolean;
    actions?: Array<{
        label: string;
        action: string;
        style?: 'primary' | 'secondary' | 'danger';
    }>;
}
export interface Modal {
    id: string;
    type: string;
    title: string;
    data?: any;
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    closable?: boolean;
}
export interface UIState {
    theme: 'light' | 'dark' | 'auto';
    sidebarCollapsed: boolean;
    sidebarWidth: number;
    notifications: Notification[];
    modals: Modal[];
    loading: {
        global: boolean;
        components: Record<string, boolean>;
    };
    layout: {
        headerHeight: number;
        sidebarMinWidth: number;
        sidebarMaxWidth: number;
        contentPadding: number;
    };
    preferences: {
        language: string;
        timezone: string;
        dateFormat: string;
        timeFormat: '12h' | '24h';
        currency: string;
        autoRefresh: boolean;
        refreshInterval: number;
        soundEnabled: boolean;
        animationsEnabled: boolean;
        compactMode: boolean;
        showTooltips: boolean;
        keyboardShortcuts: boolean;
    };
    dashboard: {
        layout: 'grid' | 'list';
        widgets: Array<{
            id: string;
            type: string;
            position: {
                x: number;
                y: number;
                w: number;
                h: number;
            };
            visible: boolean;
            config: Record<string, any>;
        }>;
        refreshInterval: number;
        autoRefresh: boolean;
    };
    tables: Record<string, {
        pageSize: number;
        sortBy: string;
        sortDirection: 'asc' | 'desc';
        columns: Array<{
            key: string;
            visible: boolean;
            width?: number;
            order: number;
        }>;
        filters: Record<string, any>;
    }>;
    breadcrumbs: Array<{
        label: string;
        path: string;
        icon?: string;
    }>;
    searchHistory: string[];
    recentItems: Array<{
        id: string;
        type: 'assessment' | 'finding' | 'report';
        name: string;
        path: string;
        timestamp: string;
    }>;
    shortcuts: Array<{
        key: string;
        action: string;
        description: string;
        enabled: boolean;
    }>;
}
export declare const setTheme: import("@reduxjs/toolkit").ActionCreatorWithPayload<"auto" | "light" | "dark", "ui/setTheme">, toggleSidebar: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"ui/toggleSidebar">, setSidebarCollapsed: import("@reduxjs/toolkit").ActionCreatorWithPayload<boolean, "ui/setSidebarCollapsed">, setSidebarWidth: import("@reduxjs/toolkit").ActionCreatorWithPayload<number, "ui/setSidebarWidth">, addNotification: import("@reduxjs/toolkit").ActionCreatorWithPayload<Omit<Notification, "id" | "timestamp">, "ui/addNotification">, removeNotification: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "ui/removeNotification">, clearNotifications: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"ui/clearNotifications">, markNotificationAsRead: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "ui/markNotificationAsRead">, openModal: import("@reduxjs/toolkit").ActionCreatorWithPayload<Omit<Modal, "id">, "ui/openModal">, closeModal: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "ui/closeModal">, closeAllModals: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"ui/closeAllModals">, updateModal: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    id: string;
    data: Partial<Modal>;
}, "ui/updateModal">, setGlobalLoading: import("@reduxjs/toolkit").ActionCreatorWithPayload<boolean, "ui/setGlobalLoading">, setComponentLoading: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    component: string;
    loading: boolean;
}, "ui/setComponentLoading">, clearComponentLoading: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "ui/clearComponentLoading">, updatePreferences: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    language: string;
    timezone: string;
    dateFormat: string;
    timeFormat: "12h" | "24h";
    currency: string;
    autoRefresh: boolean;
    refreshInterval: number;
    soundEnabled: boolean;
    animationsEnabled: boolean;
    compactMode: boolean;
    showTooltips: boolean;
    keyboardShortcuts: boolean;
}>, "ui/updatePreferences">, updateDashboardLayout: import("@reduxjs/toolkit").ActionCreatorWithPayload<"grid" | "list", "ui/updateDashboardLayout">, updateDashboardWidgets: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    id: string;
    type: string;
    position: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
    visible: boolean;
    config: Record<string, any>;
}[], "ui/updateDashboardWidgets">, toggleDashboardWidget: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "ui/toggleDashboardWidget">, updateWidgetConfig: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    id: string;
    config: Record<string, any>;
}, "ui/updateWidgetConfig">, setDashboardAutoRefresh: import("@reduxjs/toolkit").ActionCreatorWithPayload<boolean, "ui/setDashboardAutoRefresh">, setDashboardRefreshInterval: import("@reduxjs/toolkit").ActionCreatorWithPayload<number, "ui/setDashboardRefreshInterval">, updateTableConfig: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    tableId: string;
    config: Partial<UIState["tables"][string]>;
}, "ui/updateTableConfig">, resetTableConfig: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "ui/resetTableConfig">, setBreadcrumbs: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    label: string;
    path: string;
    icon?: string;
}[], "ui/setBreadcrumbs">, addBreadcrumb: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    label: string;
    path: string;
    icon?: string;
}, "ui/addBreadcrumb">, clearBreadcrumbs: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"ui/clearBreadcrumbs">, addSearchTerm: import("@reduxjs/toolkit").ActionCreatorWithPayload<string, "ui/addSearchTerm">, clearSearchHistory: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"ui/clearSearchHistory">, addRecentItem: import("@reduxjs/toolkit").ActionCreatorWithPayload<Omit<{
    id: string;
    type: "assessment" | "finding" | "report";
    name: string;
    path: string;
    timestamp: string;
}, "timestamp">, "ui/addRecentItem">, clearRecentItems: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"ui/clearRecentItems">, updateShortcut: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    key: string;
    enabled: boolean;
}, "ui/updateShortcut">, resetShortcuts: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"ui/resetShortcuts">, updateLayout: import("@reduxjs/toolkit").ActionCreatorWithPayload<Partial<{
    headerHeight: number;
    sidebarMinWidth: number;
    sidebarMaxWidth: number;
    contentPadding: number;
}>, "ui/updateLayout">;
declare const _default: import("redux").Reducer<UIState>;
export default _default;
