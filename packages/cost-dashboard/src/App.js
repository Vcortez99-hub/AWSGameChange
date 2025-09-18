"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_router_dom_1 = require("react-router-dom");
const material_1 = require("@mui/material");
const AuthContext_1 = require("./contexts/AuthContext");
const Layout_1 = require("./components/Layout/Layout");
const LoginPage_1 = require("./pages/LoginPage");
const DashboardPage_1 = require("./pages/DashboardPage");
const ClientsPage_1 = require("./pages/ClientsPage");
const ClientDetailPage_1 = __importDefault(require("./pages/ClientDetailPage"));
const AnalysisPage_1 = require("./pages/AnalysisPage");
const ReportsPage_1 = require("./pages/ReportsPage");
const SettingsPage_1 = require("./pages/SettingsPage");
const TestMCPDashboard_1 = require("./pages/TestMCPDashboard");
const SimpleMCPDashboard_1 = require("./pages/SimpleMCPDashboard");
const MCPToolsPage_1 = __importDefault(require("./pages/MCPToolsPage"));
const LoadingSpinner_1 = require("./components/UI/LoadingSpinner");
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, isLoading } = (0, AuthContext_1.useAuth)();
    if (isLoading) {
        return (<material_1.Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <LoadingSpinner_1.LoadingSpinner size={60}/>
      </material_1.Box>);
    }
    if (!isAuthenticated) {
        return <react_router_dom_1.Navigate to="/login" replace/>;
    }
    return <>{children}</>;
};
const AppRoutes = () => {
    const { isAuthenticated } = (0, AuthContext_1.useAuth)();
    return (<react_router_dom_1.Routes>
      <react_router_dom_1.Route path="/login" element={isAuthenticated ? <react_router_dom_1.Navigate to="/mcp" replace/> : <LoginPage_1.LoginPage />}/>
      <react_router_dom_1.Route path="/" element={<ProtectedRoute>
            <Layout_1.Layout />
          </ProtectedRoute>}>
        <react_router_dom_1.Route index element={<react_router_dom_1.Navigate to="/mcp" replace/>}/>
        <react_router_dom_1.Route path="test" element={<TestMCPDashboard_1.TestMCPDashboard />}/>
        <react_router_dom_1.Route path="mcp" element={<SimpleMCPDashboard_1.SimpleMCPDashboard />}/>
        <react_router_dom_1.Route path="mcp-tools" element={<MCPToolsPage_1.default />}/>
        <react_router_dom_1.Route path="dashboard" element={<DashboardPage_1.DashboardPage />}/>
        <react_router_dom_1.Route path="clients" element={<ClientsPage_1.ClientsPage />}/>
        <react_router_dom_1.Route path="clients/:clientId" element={<ClientDetailPage_1.default />}/>
        <react_router_dom_1.Route path="analysis" element={<AnalysisPage_1.AnalysisPage />}/>
        <react_router_dom_1.Route path="analysis/:analysisId" element={<AnalysisPage_1.AnalysisPage />}/>
        <react_router_dom_1.Route path="reports" element={<ReportsPage_1.ReportsPage />}/>
        <react_router_dom_1.Route path="settings" element={<SettingsPage_1.SettingsPage />}/>
      </react_router_dom_1.Route>
      <react_router_dom_1.Route path="*" element={<react_router_dom_1.Navigate to="/mcp" replace/>}/>
    </react_router_dom_1.Routes>);
};
const App = () => {
    return <AppRoutes />;
};
exports.default = App;
//# sourceMappingURL=App.js.map