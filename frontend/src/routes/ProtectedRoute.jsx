import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoadingState } from '../components/feedback/LoadingState';

export function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="login-page">
        <LoadingState message="Verificando sesión activa..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <section className="card">
        <div className="state-panel" role="alert">
          <div className="state-icon error" aria-hidden="true">
            <ShieldAlert size={22} />
          </div>
          <h2 className="state-title">Acceso restringido</h2>
          <p className="state-message">
            Tu rol actual no tiene permisos para acceder a este módulo.
          </p>
        </div>
      </section>
    );
  }

  return <Outlet />;
}
