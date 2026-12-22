import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BrandingProvider } from './context/BrandingContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Payments from './pages/Payments';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Classes from './pages/Classes';
import Graduations from './pages/Graduations';
import QRCheckin from './pages/QRCheckin';
import MemberQR from './pages/MemberQR';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Cargando...</div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <BrandingProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/members" element={
              <ProtectedRoute>
                <Layout>
                  <Members />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/payments" element={
              <ProtectedRoute>
                <Layout>
                  <Payments />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/alerts" element={
              <ProtectedRoute>
                <Layout>
                  <Alerts />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/reports" element={
              <ProtectedRoute>
                <Layout>
                  <Reports />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/classes" element={
              <ProtectedRoute>
                <Layout>
                  <Classes />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/graduations" element={
              <ProtectedRoute>
                <Layout>
                  <Graduations />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/qr-checkin" element={
              <ProtectedRoute>
                <Layout>
                  <QRCheckin />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/member-qr" element={
              <ProtectedRoute>
                <Layout>
                  <MemberQR />
                </Layout>
              </ProtectedRoute>
            } />
          </Routes>
        </Router>
      </BrandingProvider>
    </AuthProvider>
  );
}

export default App
