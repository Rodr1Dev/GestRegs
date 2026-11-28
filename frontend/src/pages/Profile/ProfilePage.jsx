import { LogOut, ShieldCheck } from 'lucide-react';

const ROLE_LABELS = {
  ADMIN: 'Administrador',
  TEACHER: 'Docente',
  STUDENT: 'Estudiante',
};

export function ProfilePage({ user, onLogout }) {
  return (
    <section className="card" style={{ maxWidth: 640 }}>
      <div className="card-header">
        <div>
          <h2 className="card-title">Información de la cuenta</h2>
          <p className="card-subtitle">Datos de tu sesión activa en el sistema</p>
        </div>
        <span className="badge badge-purple">
          <ShieldCheck size={14} />
          {ROLE_LABELS[user?.role] || user?.role || 'Usuario'}
        </span>
      </div>

      <div className="form-grid" style={{ marginBottom: 20 }}>
        <div className="form-field">
          <span className="form-label">Nombre completo</span>
          <div>{user?.fullName || '-'}</div>
        </div>
        <div className="form-field">
          <span className="form-label">Correo institucional</span>
          <div>{user?.email || '-'}</div>
        </div>
      </div>

      <button type="button" className="btn btn-danger-outline" onClick={onLogout}>
        <LogOut size={16} />
        <span>Cerrar sesión</span>
      </button>
    </section>
  );
}
