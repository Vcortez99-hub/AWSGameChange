import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Types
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
      position: { x: number; y: number; w: number; h: number };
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

// Initial state
const initialState: UIState = {
  theme: (localStorage.getItem('theme') as UIState['theme']) || 'auto',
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
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme
    setTheme: (state, action: PayloadAction<UIState['theme']>) => {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
    },

    // Sidebar
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      localStorage.setItem('sidebarCollapsed', state.sidebarCollapsed.toString());
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
      localStorage.setItem('sidebarCollapsed', action.payload.toString());
    },
    setSidebarWidth: (state, action: PayloadAction<number>) => {
      const width = Math.max(
        state.layout.sidebarMinWidth,
        Math.min(state.layout.sidebarMaxWidth, action.payload)
      );
      state.sidebarWidth = width;
      localStorage.setItem('sidebarWidth', width.toString());
    },

    // Notifications
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp'>>) => {
      const notification: Notification = {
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
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    markNotificationAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        // Add read status if needed
      }
    },

    // Modals
    openModal: (state, action: PayloadAction<Omit<Modal, 'id'>>) => {
      const modal: Modal = {
        ...action.payload,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      };
      state.modals.push(modal);
    },
    closeModal: (state, action: PayloadAction<string>) => {
      state.modals = state.modals.filter(m => m.id !== action.payload);
    },
    closeAllModals: (state) => {
      state.modals = [];
    },
    updateModal: (state, action: PayloadAction<{ id: string; data: Partial<Modal> }>) => {
      const modal = state.modals.find(m => m.id === action.payload.id);
      if (modal) {
        Object.assign(modal, action.payload.data);
      }
    },

    // Loading
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setComponentLoading: (state, action: PayloadAction<{ component: string; loading: boolean }>) => {
      state.loading.components[action.payload.component] = action.payload.loading;
    },
    clearComponentLoading: (state, action: PayloadAction<string>) => {
      delete state.loading.components[action.payload];
    },

    // Preferences
    updatePreferences: (state, action: PayloadAction<Partial<UIState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
      
      // Save specific preferences to localStorage
      if (action.payload.language) {
        localStorage.setItem('language', action.payload.language);
      }
    },

    // Dashboard
    updateDashboardLayout: (state, action: PayloadAction<UIState['dashboard']['layout']>) => {
      state.dashboard.layout = action.payload;
    },
    updateDashboardWidgets: (state, action: PayloadAction<UIState['dashboard']['widgets']>) => {
      state.dashboard.widgets = action.payload;
    },
    toggleDashboardWidget: (state, action: PayloadAction<string>) => {
      const widget = state.dashboard.widgets.find(w => w.id === action.payload);
      if (widget) {
        widget.visible = !widget.visible;
      }
    },
    updateWidgetConfig: (state, action: PayloadAction<{ id: string; config: Record<string, any> }>) => {
      const widget = state.dashboard.widgets.find(w => w.id === action.payload.id);
      if (widget) {
        widget.config = { ...widget.config, ...action.payload.config };
      }
    },
    setDashboardAutoRefresh: (state, action: PayloadAction<boolean>) => {
      state.dashboard.autoRefresh = action.payload;
    },
    setDashboardRefreshInterval: (state, action: PayloadAction<number>) => {
      state.dashboard.refreshInterval = action.payload;
    },

    // Tables
    updateTableConfig: (state, action: PayloadAction<{ tableId: string; config: Partial<UIState['tables'][string]> }>) => {
      const { tableId, config } = action.payload;
      state.tables[tableId] = { ...state.tables[tableId], ...config };
    },
    resetTableConfig: (state, action: PayloadAction<string>) => {
      delete state.tables[action.payload];
    },

    // Breadcrumbs
    setBreadcrumbs: (state, action: PayloadAction<UIState['breadcrumbs']>) => {
      state.breadcrumbs = action.payload;
    },
    addBreadcrumb: (state, action: PayloadAction<UIState['breadcrumbs'][0]>) => {
      state.breadcrumbs.push(action.payload);
    },
    clearBreadcrumbs: (state) => {
      state.breadcrumbs = [];
    },

    // Search History
    addSearchTerm: (state, action: PayloadAction<string>) => {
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
    addRecentItem: (state, action: PayloadAction<Omit<UIState['recentItems'][0], 'timestamp'>>) => {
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
    updateShortcut: (state, action: PayloadAction<{ key: string; enabled: boolean }>) => {
      const shortcut = state.shortcuts.find(s => s.key === action.payload.key);
      if (shortcut) {
        shortcut.enabled = action.payload.enabled;
      }
    },
    resetShortcuts: (state) => {
      state.shortcuts = initialState.shortcuts;
    },

    // Layout
    updateLayout: (state, action: PayloadAction<Partial<UIState['layout']>>) => {
      state.layout = { ...state.layout, ...action.payload };
    },
  },
});

export const {
  // Theme
  setTheme,
  
  // Sidebar
  toggleSidebar,
  setSidebarCollapsed,
  setSidebarWidth,
  
  // Notifications
  addNotification,
  removeNotification,
  clearNotifications,
  markNotificationAsRead,
  
  // Modals
  openModal,
  closeModal,
  closeAllModals,
  updateModal,
  
  // Loading
  setGlobalLoading,
  setComponentLoading,
  clearComponentLoading,
  
  // Preferences
  updatePreferences,
  
  // Dashboard
  updateDashboardLayout,
  updateDashboardWidgets,
  toggleDashboardWidget,
  updateWidgetConfig,
  setDashboardAutoRefresh,
  setDashboardRefreshInterval,
  
  // Tables
  updateTableConfig,
  resetTableConfig,
  
  // Breadcrumbs
  setBreadcrumbs,
  addBreadcrumb,
  clearBreadcrumbs,
  
  // Search History
  addSearchTerm,
  clearSearchHistory,
  
  // Recent Items
  addRecentItem,
  clearRecentItems,
  
  // Shortcuts
  updateShortcut,
  resetShortcuts,
  
  // Layout
  updateLayout,
} = uiSlice.actions;

export default uiSlice.reducer;