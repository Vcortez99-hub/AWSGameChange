import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from './store';
import Layout from './components/layout/Layout';
import ErrorBoundary from './components/common/ErrorBoundary';
import NotificationToast from './components/common/NotificationToast';

// Pages
import { Dashboard } from './pages/Dashboard';
import AssessmentList from './components/assessments/AssessmentList';

// Lazy load components for better performance
const AssessmentDetails = React.lazy(() => import('./pages/AssessmentDetails'));
const AssessmentForm = React.lazy(() => import('./pages/AssessmentForm'));
const FindingsList = React.lazy(() => import('./pages/FindingsList'));
const FindingDetails = React.lazy(() => import('./pages/FindingDetails'));
const ReportsList = React.lazy(() => import('./pages/ReportsList'));
const ReportGenerator = React.lazy(() => import('./pages/ReportGenerator'));
const ComplianceOverview = React.lazy(() => import('./pages/ComplianceOverview'));
const Analytics = React.lazy(() => import('./pages/Analytics'));
const AdminUsers = React.lazy(() => import('./pages/AdminUsers'));
const AdminSettings = React.lazy(() => import('./pages/AdminSettings'));
const Profile = React.lazy(() => import('./pages/Profile'));
const Login = React.lazy(() => import('./pages/Login'));

// Protected Route Component
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Loading Fallback Component
const LoadingFallback: React.FC = () => (
  <div className="loading-fallback">
    <div className="loading-spinner">
      <div className="spinner"></div>
      <p>Carregando...</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const { isAuthenticated, loading } = useAppSelector((state) => state.auth);

  // Show loading screen while checking authentication
  if (loading) {
    return <LoadingFallback />;
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="app">
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                <React.Suspense fallback={<LoadingFallback />}>
                  {isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
                </React.Suspense>
              } 
            />

            {/* Protected Routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <React.Suspense fallback={<LoadingFallback />}>
                      <Routes>
                        {/* Dashboard */}
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/" element={<Navigate to="/dashboard" replace />} />

                        {/* Assessments */}
                        <Route path="/assessments" element={<AssessmentList />} />
                        <Route path="/assessments/new" element={<AssessmentForm />} />
                        <Route path="/assessments/:id" element={<AssessmentDetails />} />
                        <Route path="/assessments/:id/edit" element={<AssessmentForm />} />

                        {/* Findings */}
                        <Route path="/findings" element={<FindingsList />} />
                        <Route path="/findings/:id" element={<FindingDetails />} />

                        {/* Reports */}
                        <Route path="/reports" element={<ReportsList />} />
                        <Route path="/reports/generate" element={<ReportGenerator />} />
                        <Route path="/reports/scheduled" element={<ReportsList />} />

                        {/* Compliance */}
                        <Route path="/compliance" element={<ComplianceOverview />} />
                        <Route path="/compliance/frameworks" element={<ComplianceOverview />} />
                        <Route path="/compliance/controls" element={<ComplianceOverview />} />

                        {/* Analytics */}
                        <Route path="/analytics" element={<Analytics />} />

                        {/* Admin Routes */}
                        <Route
                          path="/admin/users"
                          element={
                            <ProtectedRoute requiredRole="admin">
                              <AdminUsers />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/admin/settings"
                          element={
                            <ProtectedRoute requiredRole="admin">
                              <AdminSettings />
                            </ProtectedRoute>
                          }
                        />

                        {/* Profile */}
                        <Route path="/profile" element={<Profile />} />

                        {/* 404 */}
                        <Route 
                          path="*" 
                          element={
                            <div className="not-found">
                              <div className="not-found-content">
                                <h1>404</h1>
                                <h2>Página não encontrada</h2>
                                <p>A página que você está procurando não existe.</p>
                                <button 
                                  onClick={() => window.history.back()}
                                  className="btn btn-primary"
                                >
                                  Voltar
                                </button>
                              </div>
                            </div>
                          } 
                        />
                      </Routes>
                    </React.Suspense>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>

          {/* Global Components */}
          <NotificationToast />
        </div>
      </Router>
    </ErrorBoundary>
  );
};

export default App;