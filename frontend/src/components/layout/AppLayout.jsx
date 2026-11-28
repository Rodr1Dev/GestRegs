import { useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { ErrorState } from '../feedback/ErrorState';

const TITLES_BY_PATH = {
  '/': 'Dashboard',
  '/students': 'Gestión de Estudiantes',
  '/teachers': 'Gestión de Docentes',
  '/courses': 'Cursos Académicos',
  '/grades': 'Calificaciones',
  '/profile': 'Mi Perfil',
};

export function AppLayout({ user, onLogout, logoutPending, logoutError }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const location = useLocation();
  const title = TITLES_BY_PATH[location.pathname] || 'GestRegs';

  function closeSidebar() {
    if (sidebarOpen) {
      setSidebarOpen(false);
      menuButtonRef.current?.focus();
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        userRole={user?.role || 'ADMIN'}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
        onLogout={onLogout}
        logoutPending={logoutPending}
      />
      <div className="app-main">
        <Topbar
          title={title}
          user={user}
          menuButtonRef={menuButtonRef}
          sidebarOpen={sidebarOpen}
          onOpenMenu={() => setSidebarOpen(true)}
          onLogout={onLogout}
          logoutPending={logoutPending}
        />
        <main className="page-content">
          {logoutError && <ErrorState title="Cierre de sesión pendiente" message={logoutError} />}
          <Outlet context={{ onLogout, logoutPending }} />
        </main>
      </div>
    </div>
  );
}
