"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const client_1 = __importDefault(require("react-dom/client"));
const react_router_dom_1 = require("react-router-dom");
const react_query_1 = require("@tanstack/react-query");
const styles_1 = require("@mui/material/styles");
const material_1 = require("@mui/material");
const LocalizationProvider_1 = require("@mui/x-date-pickers/LocalizationProvider");
const AdapterDateFns_1 = require("@mui/x-date-pickers/AdapterDateFns");
const locale_1 = require("date-fns/locale");
const react_hot_toast_1 = require("react-hot-toast");
const App_1 = __importDefault(require("./App"));
const AuthContext_1 = require("./contexts/AuthContext");
const ClientContext_1 = require("./contexts/ClientContext");
const ErrorBoundary_1 = require("./components/ErrorBoundary");
// Create a client
const queryClient = new react_query_1.QueryClient({
    defaultOptions: {
        queries: {
            retry: 3,
            retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
            staleTime: 5 * 60 * 1000, // 5 minutes
            gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
        },
        mutations: {
            retry: 1,
            retryDelay: 1000,
        },
    },
});
// Create theme
const theme = (0, styles_1.createTheme)({
    palette: {
        mode: 'light',
        primary: {
            main: '#1976d2',
            light: '#42a5f5',
            dark: '#1565c0',
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#dc004e',
            light: '#ff5983',
            dark: '#9a0036',
            contrastText: '#ffffff',
        },
        success: {
            main: '#2e7d32',
            light: '#4caf50',
            dark: '#1b5e20',
            contrastText: '#ffffff',
        },
        warning: {
            main: '#ed6c02',
            light: '#ff9800',
            dark: '#e65100',
            contrastText: '#ffffff',
        },
        error: {
            main: '#d32f2f',
            light: '#ef5350',
            dark: '#c62828',
            contrastText: '#ffffff',
        },
        info: {
            main: '#0288d1',
            light: '#03a9f4',
            dark: '#01579b',
            contrastText: '#ffffff',
        },
        background: {
            default: '#f5f5f5',
            paper: '#ffffff',
        },
        text: {
            primary: 'rgba(0, 0, 0, 0.87)',
            secondary: 'rgba(0, 0, 0, 0.6)',
        },
    },
    typography: {
        fontFamily: [
            'Inter',
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            'Roboto',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
        ].join(','),
        h1: {
            fontWeight: 700,
            fontSize: '2.5rem',
            lineHeight: 1.2,
        },
        h2: {
            fontWeight: 600,
            fontSize: '2rem',
            lineHeight: 1.3,
        },
        h3: {
            fontWeight: 600,
            fontSize: '1.75rem',
            lineHeight: 1.3,
        },
        h4: {
            fontWeight: 600,
            fontSize: '1.5rem',
            lineHeight: 1.4,
        },
        h5: {
            fontWeight: 600,
            fontSize: '1.25rem',
            lineHeight: 1.4,
        },
        h6: {
            fontWeight: 600,
            fontSize: '1.125rem',
            lineHeight: 1.4,
        },
        body1: {
            fontSize: '1rem',
            lineHeight: 1.5,
        },
        body2: {
            fontSize: '0.875rem',
            lineHeight: 1.5,
        },
        button: {
            fontWeight: 500,
            textTransform: 'none',
        },
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: '8px 16px',
                    fontWeight: 500,
                    textTransform: 'none',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                    },
                },
                contained: {
                    '&:hover': {
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
                    '&:hover': {
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    fontWeight: 500,
                },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    borderRadius: 0,
                    borderRight: '1px solid rgba(0, 0, 0, 0.12)',
                },
            },
        },
    },
});
// Toast configuration
const toastOptions = {
    duration: 4000,
    position: 'top-right',
    style: {
        borderRadius: '8px',
        background: '#333',
        color: '#fff',
        fontFamily: 'Inter, sans-serif',
    },
    success: {
        iconTheme: {
            primary: '#4caf50',
            secondary: '#fff',
        },
    },
    error: {
        iconTheme: {
            primary: '#f44336',
            secondary: '#fff',
        },
    },
};
// Performance monitoring
if (import.meta.env.DEV) {
    // Enable React DevTools profiler
    if (typeof window !== 'undefined') {
        const hook = window.__REACT_DEVTOOLS_GLOBAL_HOOK__;
        if (hook) {
            hook.onCommitFiberRoot = (id, root, priorityLevel) => {
                // Custom profiler logic
            };
        }
    }
}
// Error reporting (you can integrate with services like Sentry)
const reportError = (error, errorInfo) => {
    console.error('Application Error:', error, errorInfo);
    // In production, you would send this to an error reporting service
    if (import.meta.env.PROD) {
        // Example: Sentry.captureException(error, { extra: errorInfo });
    }
};
// Service Worker registration for PWA
if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('/sw.js')
            .then((registration) => {
            console.log('SW registered: ', registration);
        })
            .catch((registrationError) => {
            console.log('SW registration failed: ', registrationError);
        });
    });
}
// Render the app
const root = client_1.default.createRoot(document.getElementById('root'));
root.render(<react_1.default.StrictMode>
    <ErrorBoundary_1.ErrorBoundary>
      <react_query_1.QueryClientProvider client={queryClient}>
        <styles_1.ThemeProvider theme={theme}>
          <LocalizationProvider_1.LocalizationProvider dateAdapter={AdapterDateFns_1.AdapterDateFns} adapterLocale={locale_1.ptBR}>
            <material_1.CssBaseline />
            <react_router_dom_1.BrowserRouter>
              <AuthContext_1.AuthProvider>
                <ClientContext_1.ClientProvider>
                  <App_1.default />
                  <react_hot_toast_1.Toaster toastOptions={toastOptions}/>
                </ClientContext_1.ClientProvider>
              </AuthContext_1.AuthProvider>
            </react_router_dom_1.BrowserRouter>
          </LocalizationProvider_1.LocalizationProvider>
        </styles_1.ThemeProvider>
      </react_query_1.QueryClientProvider>
    </ErrorBoundary_1.ErrorBoundary>
  </react_1.default.StrictMode>);
// Hot Module Replacement (HMR) for development
if (import.meta.env.DEV && import.meta.hot) {
    import.meta.hot.accept('./App', () => {
        // Recarregar a aplicação quando o App.tsx for modificado
        window.location.reload();
    });
}
//# sourceMappingURL=main.js.map