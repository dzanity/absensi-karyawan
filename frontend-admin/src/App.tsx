import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import AdminLayout from './components/Layout/AdminLayout';
import LoginPage from './pages/LoginPage';
import EmployeesPage from './pages/EmployeesPage';
import AttendanceMonitorPage from './pages/AttendanceMonitorPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route element={<ProtectedRoute><NotificationProvider><AdminLayout /></NotificationProvider></ProtectedRoute>}>
      <Route path="/" element={<EmployeesPage />} />
      <Route path="/attendance" element={<AttendanceMonitorPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App: React.FC = () => (
  <ConfigProvider theme={{
    token: { colorPrimary: '#f093fb', borderRadius: 8, fontFamily: "'Inter', -apple-system, sans-serif" },
  }}>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  </ConfigProvider>
);

export default App;
