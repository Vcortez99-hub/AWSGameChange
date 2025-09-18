"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_redux_1 = require("react-redux");
const react_query_1 = require("@tanstack/react-query");
const react_query_devtools_1 = require("@tanstack/react-query-devtools");
const store_1 = require("./store");
const App_tsx_1 = __importDefault(require("./App.tsx"));
require("./styles/globals.css");
// Create a client
const queryClient = new react_query_1.QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});
// Error handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    // You can add error reporting service here
});
// Error handler for uncaught errors
window.addEventListener('error', (event) => {
    console.error('Uncaught error:', event.error);
    // You can add error reporting service here
});
// Service Worker registration
if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
            console.log('SW registered: ', registration);
        })
            .catch((registrationError) => {
            console.log('SW registration failed: ', registrationError);
        });
    });
}
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode>
    <ErrorBoundary>
      <react_redux_1.Provider store={store_1.store}>
        <react_query_1.QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <ThemeProvider theme={theme}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <CssBaseline />
                <SnackbarProvider maxSnack={3} anchorOrigin={{
        vertical: 'top',
        horizontal: 'right',
    }} autoHideDuration={5000} preventDuplicate>
                  <App_tsx_1.default />
                </SnackbarProvider>
              </LocalizationProvider>
            </ThemeProvider>
          </BrowserRouter>
          {import.meta.env.DEV && <react_query_devtools_1.ReactQueryDevtools initialIsOpen={false}/>}
        </react_query_1.QueryClientProvider>
      </react_redux_1.Provider>
    </ErrorBoundary>
  </React.StrictMode>);
// Hot Module Replacement (HMR) - Vite specific
if (import.meta.hot) {
    import.meta.hot.accept();
}
//# sourceMappingURL=main.js.map