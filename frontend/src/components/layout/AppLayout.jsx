import { useState } from 'react';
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
  const location = useLocation();
  const title = TITLES_BY_PATH[location.pathname] || 'GestRegs';

  return (
    <div className="app-shell">
      <Sidebar
        userRole={user?.role || 'ADMIN'}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
        logoutPending={logoutPending}
      />
      <div className="app-main">
        <Topbar
          title={title}
          user={user}
          onToggleMenu={() => setSidebarOpen((prev) => !prev)}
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
