import { useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useOutletContext,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/Login/LoginPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { StudentsPage } from './pages/Students/StudentsPage';
import { TeachersPage } from './pages/Teachers/TeachersPage';
import { CoursesPage } from './pages/Courses/CoursesPage';
import { GradesPage } from './pages/Grades/GradesPage';
import { ProfilePage } from './pages/Profile/ProfilePage';

function LoginRoute() {
  const { isAuthenticated, login, sessionExpiredMessage } = useAuth();
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    const destination = location.state?.from?.pathname || '/';
    return <Navigate to={destination} replace />;
  }

  const handleLogin = async (credentials) => {
    setSubmitting(true);
    setAuthError('');
    try {
      await login(credentials);
      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });
    } catch (err) {
      setAuthError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LoginPage
      onSubmitLogin={handleLogin}
      authError={authError || sessionExpiredMessage}
      submitting={submitting}
    />
  );
}

function AuthenticatedShell() {
  const { user, logout } = useAuth();
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutPending(true);
    setLogoutError('');
    try {
      await logout();
    } catch (error) {
      setLogoutError(`No se pudo cerrar la sesión. ${error.message}`);
    } finally {
      setLogoutPending(false);
    }
  };

  return (
    <AppLayout
      user={user}
      onLogout={handleLogout}
      logoutPending={logoutPending}
      logoutError={logoutError}
    />
  );
}

function ProfileRoute() {
  const { user } = useAuth();
  const { onLogout, logoutPending } = useOutletContext();
  return <ProfilePage user={user} onLogout={onLogout} logoutPending={logoutPending} />;
}

function AuthenticatedRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedShell />}>
          <Route path="/" element={<DashboardPage user={user} />} />

          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'TEACHER', 'STUDENT']} />}>
            <Route path="/courses" element={<CoursesPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['TEACHER', 'STUDENT']} />}>
            <Route path="/grades" element={<GradesPage />} />
          </Route>

          <Route path="/profile" element={<ProfileRoute />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AuthenticatedRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
