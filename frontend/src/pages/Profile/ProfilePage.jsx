import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LogOut,
  ShieldCheck,
  Mail,
  User,
  KeyRound,
  Clock,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Toast } from '../../components/feedback/Toast';
import { useToast } from '../../hooks/useToast';

const ROLE_LABELS = {
  ADMIN: 'Administrador',
  TEACHER: 'Docente',
  STUDENT: 'Estudiante',
};

const ROLE_DESCRIPTIONS = {
  ADMIN: 'Control completo sobre el registro de estudiantes, plana docente, cursos y matrículas.',
  TEACHER: 'Acceso a tus cursos asignados, lista de matriculados y registro de calificaciones.',
  STUDENT: 'Consulta en línea de tus cursos matriculados, calificaciones y promedio académico.',
};

const PERMISSIONS_BY_ROLE = {
  ADMIN: [
    { label: 'Gestionar estudiantes (crear, editar, eliminar y buscar)', to: '/students' },
    { label: 'Administrar docentes y departamentos académicos', to: '/teachers' },
    { label: 'Gestionar cursos, créditos y matrículas de alumnos', to: '/courses' },
    { label: 'Consultar indicadores generales en el dashboard', to: '/' },
  ],
  TEACHER: [
    { label: 'Consultar tus cursos asignados y estudiantes matriculados', to: '/courses' },
    { label: 'Registrar y actualizar calificaciones en escala vigesimal (0 a 20)', to: '/grades' },
    { label: 'Ver resumen de actividad académica en el dashboard', to: '/' },
  ],
  STUDENT: [
    { label: 'Consultar los cursos en los que estás matriculado', to: '/courses' },
    { label: 'Revisar tus calificaciones y estado de aprobación', to: '/grades' },
    { label: 'Consultar tu promedio y resumen en el dashboard', to: '/' },
  ],
};

function getInitials(name = 'US') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function ProfilePage({ user, onLogout, logoutPending }) {
  const { refreshSession } = useAuth();
  const { toasts, showToast, dismissToast } = useToast();
  const [checkingSession, setCheckingSession] = useState(false);

  const role = user?.role || 'STUDENT';
  const roleLabel = ROLE_LABELS[role] || role;
  const permissions = PERMISSIONS_BY_ROLE[role] || [];
  const sessionTimeout = user.sessionTimeoutMinutes;

  const handleVerifySession = async () => {
    setCheckingSession(true);
    try {
      const current = await refreshSession();
      if (current) {
        showToast(`Sesión verificada en el servidor para ${current.email}.`, 'success');
      }
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setCheckingSession(false);
    }
  };

  return (
    <>
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="page-header">
        <div>
          <h2 className="page-heading">Mi perfil</h2>
          <p className="page-description">
            Consulta los datos de tu cuenta institucional, el estado de tu sesión y tus permisos.
          </p>
        </div>
      </div>

      <section className="card profile-hero">
        <div className="profile-hero-main">
          <div className="profile-avatar-lg" aria-hidden="true">
            {getInitials(user?.fullName)}
          </div>
          <div>
            <div className="profile-name-row">
              <h3 className="profile-name">{user?.fullName || '-'}</h3>
              <span className="badge badge-purple">
                <ShieldCheck size={14} />
                {roleLabel}
              </span>
              <span className="badge badge-success">Sesión activa</span>
            </div>
            <p className="profile-email">{user?.email || '-'}</p>
            <p className="card-subtitle">{ROLE_DESCRIPTIONS[role]}</p>
          </div>
        </div>

        <div className="profile-hero-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleVerifySession}
            disabled={checkingSession}
          >
            <RefreshCw size={15} />
            <span>{checkingSession ? 'Verificando...' : 'Verificar sesión'}</span>
          </button>
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={onLogout}
            disabled={logoutPending}
          >
            <LogOut size={15} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </section>

      <div className="profile-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Detalles de la cuenta y seguridad</h3>
              <p className="card-subtitle">Información verificada desde el servidor</p>
            </div>
          </div>

          <div className="profile-detail-list">
            <div className="profile-detail-item">
              <div className="profile-detail-icon" aria-hidden="true">
                <User size={16} />
              </div>
              <div>
                <div className="profile-detail-label">Nombre completo</div>
                <div className="profile-detail-value">{user?.fullName || '-'}</div>
              </div>
            </div>

            <div className="profile-detail-item">
              <div className="profile-detail-icon" aria-hidden="true">
                <Mail size={16} />
              </div>
              <div>
                <div className="profile-detail-label">Correo institucional</div>
                <div className="profile-detail-value">{user?.email || '-'}</div>
              </div>
            </div>

            <div className="profile-detail-item">
              <div className="profile-detail-icon" aria-hidden="true">
                <KeyRound size={16} />
              </div>
              <div>
                <div className="profile-detail-label">Mecanismo de sesión</div>
                <div className="profile-detail-value">
                  Sesión de servidor con cookie HttpOnly y protección CSRF
                </div>
              </div>
            </div>

            <div className="profile-detail-item">
              <div className="profile-detail-icon" aria-hidden="true">
                <Clock size={16} />
              </div>
              <div>
                <div className="profile-detail-label">Expiración por inactividad</div>
                <div className="profile-detail-value">
                  {sessionTimeout > 0
                    ? `${sessionTimeout} ${sessionTimeout === 1 ? 'minuto' : 'minutos'}`
                    : 'Sin límite por inactividad'}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Permisos de tu rol</h3>
              <p className="card-subtitle">Accesos habilitados para {roleLabel}</p>
            </div>
          </div>

          <div className="permission-list">
            {permissions.map((perm) => (
              <Link key={perm.label} to={perm.to} className="permission-item">
                <div className="permission-item-left">
                  <CheckCircle2
                    size={17}
                    style={{ color: 'var(--color-success)', flexShrink: 0 }}
                    aria-hidden="true"
                  />
                  <span>{perm.label}</span>
                </div>
                <ArrowRight size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
