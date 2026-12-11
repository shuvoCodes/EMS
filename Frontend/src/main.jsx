import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CircularProgress, CssBaseline, ThemeProvider } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import PortalLayout from './components/PortalLayout';
import { muiTheme } from './theme/muiTheme';
import './index.css';

const AcademicPage = lazy(() => import('./pages/AcademicPage'));
const AccountsPage = lazy(() => import('./pages/AccountsPage'));
const AdmissionsPage = lazy(() => import('./pages/AdmissionsPage'));
const AttendanceLeavePage = lazy(() => import('./pages/AttendanceLeavePage'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));
const CmsSettingsPage = lazy(() => import('./pages/CmsSettingsPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ExamsResultsPage = lazy(() => import('./pages/ExamsResultsPage'));
const FeesPaymentsPage = lazy(() => import('./pages/FeesPaymentsPage'));
const HrPayrollPage = lazy(() => import('./pages/HrPayrollPage'));
const InventoryAssetsPage = lazy(() => import('./pages/InventoryAssetsPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const MobilePreviewPage = lazy(() => import('./pages/MobilePreviewPage'));
const NoticesSmsPage = lazy(() => import('./pages/NoticesSmsPage'));
const PublicOnlineResultPage = lazy(() => import('./pages/PublicOnlineResultPage'));
const PublicWebsitePage = lazy(() => import('./pages/PublicWebsitePage'));
const StudentsPage = lazy(() => import('./pages/StudentsPage'));
const UserManagementPage = lazy(() => import('./pages/UserManagementPage'));

function RoleRoute({ roles, children }) {
  return (
    <ProtectedRoute allowedRoles={roles}>
      {children}
    </ProtectedRoute>
  );
}

function App() {
  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />

      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center">
                  <CircularProgress />
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<PublicWebsitePage />} />

                <Route path="/login" element={<LoginPage />} />

                <Route
                  path="/online-result"
                  element={<PublicOnlineResultPage />}
                />

                <Route
                  path="/portal"
                  element={
                    <ProtectedRoute>
                      <PortalLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardPage />} />

                  <Route
                    path="cms"
                    element={
                      <RoleRoute roles={['admin', 'principal']}>
                        <CmsSettingsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="academic"
                    element={
                      <RoleRoute
                        roles={['admin', 'principal', 'teacher']}
                      >
                        <AcademicPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="admissions"
                    element={
                      <RoleRoute
                        roles={[
                          'admin',
                          'principal',
                          'teacher',
                          'accountant',
                        ]}
                      >
                        <AdmissionsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="students"
                    element={
                      <RoleRoute
                        roles={[
                          'admin',
                          'principal',
                          'teacher',
                          'accountant',
                        ]}
                      >
                        <StudentsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="hr"
                    element={
                      <RoleRoute
                        roles={['admin', 'principal', 'accountant']}
                      >
                        <HrPayrollPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="attendance"
                    element={
                      <RoleRoute
                        roles={[
                          'admin',
                          'principal',
                          'teacher',
                          'accountant',
                        ]}
                      >
                        <AttendanceLeavePage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="exams"
                    element={
                      <RoleRoute
                        roles={[
                          'admin',
                          'principal',
                          'teacher',
                          'student',
                          'guardian',
                        ]}
                      >
                        <ExamsResultsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="fees"
                    element={
                      <RoleRoute
                        roles={[
                          'admin',
                          'principal',
                          'accountant',
                          'student',
                          'guardian',
                        ]}
                      >
                        <FeesPaymentsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="accounts"
                    element={
                      <RoleRoute
                        roles={['admin', 'principal', 'accountant']}
                      >
                        <AccountsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="inventory"
                    element={
                      <RoleRoute
                        roles={[
                          'admin',
                          'principal',
                          'accountant',
                          'teacher',
                        ]}
                      >
                        <InventoryAssetsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="certificates"
                    element={
                      <RoleRoute
                        roles={['admin', 'principal', 'teacher']}
                      >
                        <CertificatesPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="notices-sms"
                    element={
                      <RoleRoute
                        roles={['admin', 'principal', 'teacher']}
                      >
                        <NoticesSmsPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="mobile-preview"
                    element={
                      <RoleRoute
                        roles={[
                          'admin',
                          'principal',
                          'teacher',
                          'student',
                          'guardian',
                        ]}
                      >
                        <MobilePreviewPage />
                      </RoleRoute>
                    }
                  />

                  <Route
                    path="users"
                    element={
                      <RoleRoute roles={['admin']}>
                        <UserManagementPage />
                      </RoleRoute>
                    }
                  />
                </Route>

                <Route
                  path="*"
                  element={<Navigate to="/" replace />}
                />
              </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
