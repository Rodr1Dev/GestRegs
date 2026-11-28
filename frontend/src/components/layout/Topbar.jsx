import { Link } from 'react-router-dom';
import { Menu, LogOut } from 'lucide-react';

const ROLE_LABELS = {
  ADMIN: 'Administrador',
  TEACHER: 'Docente',
  STUDENT: 'Estudiante',
};

function getInitials(name = 'US') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function Topbar({
  title,
  user,
  menuButtonRef,
  sidebarOpen,
  onOpenMenu,
  onLogout,
  logoutPending,
}) {
  const displayName = user?.fullName || 'Usuario GestRegs';
  const roleLabel = ROLE_LABELS[user?.role] || user?.role || 'Invitado';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          ref={menuButtonRef}
          type="button"
          className="btn btn-secondary btn-sm mobile-menu-btn"
          onClick={onOpenMenu}
          aria-label="Abrir menú de navegación"
          aria-controls="app-sidebar"
          aria-expanded={sidebarOpen}
        >
          <Menu size={18} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      <div className="topbar-right">
        <Link to="/profile" className="user-pill" aria-label={`Ver perfil de ${displayName}`}>
          <div className="user-avatar" aria-hidden="true">
            {getInitials(displayName)}
          </div>
          <div className="user-meta">
            <span className="user-name">{displayName}</span>
            <span className="user-role">{roleLabel}</span>
          </div>
        </Link>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onLogout}
          disabled={logoutPending}
          aria-label="Cerrar sesión"
        >
          <LogOut size={15} />
          <span>Salir</span>
        </button>
      </div>
    </header>
  );
}
