import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  ClipboardCheck,
  UserCircle,
  LogOut,
  X,
} from 'lucide-react';
import sguLogo from '../../assets/sgu-logo.png';

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'TEACHER', 'STUDENT'],
  },
  {
    to: '/students',
    label: 'Estudiantes',
    icon: GraduationCap,
    roles: ['ADMIN'],
  },
  {
    to: '/teachers',
    label: 'Docentes',
    icon: Users,
    roles: ['ADMIN'],
  },
  {
    to: '/courses',
    label: 'Cursos',
    icon: BookOpen,
    roles: ['ADMIN', 'TEACHER', 'STUDENT'],
    labelByRole: {
      TEACHER: 'Mis cursos',
      STUDENT: 'Mis cursos',
    },
  },
  {
    to: '/grades',
    label: 'Calificaciones',
    icon: ClipboardCheck,
    roles: ['TEACHER', 'STUDENT'],
    labelByRole: {
      STUDENT: 'Mis calificaciones',
    },
  },
];

export function Sidebar({ userRole = 'ADMIN', isOpen, onClose, onLogout, logoutPending }) {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(userRole));
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside
        id="app-sidebar"
        className={`sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Navegación principal"
        onKeyDown={(event) => {
          if (isOpen && event.key === 'Escape') {
            onClose();
          }
        }}
      >
        <div className="sidebar-brand">
          <div className="brand-mark brand-mark-logo" aria-hidden="true">
            <img src={sguLogo} alt="" className="brand-logo-img" />
          </div>
          <div>
            <div className="brand-title">GestRegs</div>
            <div className="brand-subtitle">Gestión Universitaria</div>
          </div>
          {isOpen && (
            <button
              ref={closeButtonRef}
              type="button"
              className="btn btn-ghost btn-sm mobile-menu-btn"
              onClick={onClose}
              aria-label="Cerrar menú"
              style={{ marginLeft: 'auto' }}
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Módulos</span>
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const displayLabel = item.labelByRole?.[userRole] || item.label;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{displayLabel}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <UserCircle size={18} aria-hidden="true" />
            <span>Mi perfil</span>
          </NavLink>
          <button
            type="button"
            className="nav-link"
            style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer' }}
            onClick={onLogout}
            disabled={logoutPending}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
