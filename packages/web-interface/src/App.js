"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_router_dom_1 = require("react-router-dom");
const store_1 = require("./store");
const Layout_1 = __importDefault(require("./components/layout/Layout"));
const ErrorBoundary_1 = __importDefault(require("./components/common/ErrorBoundary"));
const NotificationToast_1 = __importDefault(require("./components/common/NotificationToast"));
// Pages
const Dashboard_1 = require("./pages/Dashboard");
const AssessmentList_1 = __importDefault(require("./components/assessments/AssessmentList"));
// Lazy load components for better performance
const AssessmentDetails = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/AssessmentDetails'))));
const AssessmentForm = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/AssessmentForm'))));
const FindingsList = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/FindingsList'))));
const FindingDetails = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/FindingDetails'))));
const ReportsList = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/ReportsList'))));
const ReportGenerator = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/ReportGenerator'))));
const ComplianceOverview = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/ComplianceOverview'))));
const Analytics = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/Analytics'))));
const AdminUsers = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/AdminUsers'))));
const AdminSettings = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/AdminSettings'))));
const Profile = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/Profile'))));
const Login = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./pages/Login'))));
const ProtectedRoute = ({ children, requiredRole }) => {
    const { isAuthenticated, user } = (0, store_1.useAppSelector)((state) => state.auth);
    if (!isAuthenticated) {
        return <react_router_dom_1.Navigate to="/login" replace/>;
    }
    if (requiredRole && user?.role !== requiredRole) {
        return <react_router_dom_1.Navigate to="/dashboard" replace/>;
    }
    return <>{children}</>;
};
// Loading Fallback Component
const LoadingFallback = () => (<div className="loading-fallback">
    <div className="loading-spinner">
      <div className="spinner"></div>
      <p>Carregando...</p>
    </div>
  </div>);
const App = () => {
    const { isAuthenticated, loading } = (0, store_1.useAppSelector)((state) => state.auth);
    // Show loading screen while checking authentication
    if (loading) {
        return <LoadingFallback />;
    }
    return (<ErrorBoundary_1.default>
      <react_router_dom_1.BrowserRouter>
        <div className="app">
          <react_router_dom_1.Routes>
            {/* Public Routes */}
            <react_router_dom_1.Route path="/login" element={<react_1.default.Suspense fallback={<LoadingFallback />}>
                  {isAuthenticated ? <react_router_dom_1.Navigate to="/dashboard" replace/> : <Login />}
                </react_1.default.Suspense>}/>

            {/* Protected Routes */}
            <react_router_dom_1.Route path="/*" element={<ProtectedRoute>
                  <Layout_1.default>
                    <react_1.default.Suspense fallback={<LoadingFallback />}>
                      <react_router_dom_1.Routes>
                        {/* Dashboard */}
                        <react_router_dom_1.Route path="/dashboard" element={<Dashboard_1.Dashboard />}/>
                        <react_router_dom_1.Route path="/" element={<react_router_dom_1.Navigate to="/dashboard" replace/>}/>

                        {/* Assessments */}
                        <react_router_dom_1.Route path="/assessments" element={<AssessmentList_1.default />}/>
                        <react_router_dom_1.Route path="/assessments/new" element={<AssessmentForm />}/>
                        <react_router_dom_1.Route path="/assessments/:id" element={<AssessmentDetails />}/>
                        <react_router_dom_1.Route path="/assessments/:id/edit" element={<AssessmentForm />}/>

                        {/* Findings */}
                        <react_router_dom_1.Route path="/findings" element={<FindingsList />}/>
                        <react_router_dom_1.Route path="/findings/:id" element={<FindingDetails />}/>

                        {/* Reports */}
                        <react_router_dom_1.Route path="/reports" element={<ReportsList />}/>
                        <react_router_dom_1.Route path="/reports/generate" element={<ReportGenerator />}/>
                        <react_router_dom_1.Route path="/reports/scheduled" element={<ReportsList />}/>

                        {/* Compliance */}
                        <react_router_dom_1.Route path="/compliance" element={<ComplianceOverview />}/>
                        <react_router_dom_1.Route path="/compliance/frameworks" element={<ComplianceOverview />}/>
                        <react_router_dom_1.Route path="/compliance/controls" element={<ComplianceOverview />}/>

                        {/* Analytics */}
                        <react_router_dom_1.Route path="/analytics" element={<Analytics />}/>

                        {/* Admin Routes */}
                        <react_router_dom_1.Route path="/admin/users" element={<ProtectedRoute requiredRole="admin">
                              <AdminUsers />
                            </ProtectedRoute>}/>
                        <react_router_dom_1.Route path="/admin/settings" element={<ProtectedRoute requiredRole="admin">
                              <AdminSettings />
                            </ProtectedRoute>}/>

                        {/* Profile */}
                        <react_router_dom_1.Route path="/profile" element={<Profile />}/>

                        {/* 404 */}
                        <react_router_dom_1.Route path="*" element={<div className="not-found">
                              <div className="not-found-content">
                                <h1>404</h1>
                                <h2>Página não encontrada</h2>
                                <p>A página que você está procurando não existe.</p>
                                <button onClick={() => window.history.back()} className="btn btn-primary">
                                  Voltar
                                </button>
                              </div>
                            </div>}/>
                      </react_router_dom_1.Routes>
                    </react_1.default.Suspense>
                  </Layout_1.default>
                </ProtectedRoute>}/>
          </react_router_dom_1.Routes>

          {/* Global Components */}
          <NotificationToast_1.default />
        </div>
      </react_router_dom_1.BrowserRouter>
    </ErrorBoundary_1.default>);
};
exports.default = App;
//# sourceMappingURL=App.js.map