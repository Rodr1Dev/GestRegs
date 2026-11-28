import { Pencil, Trash2 } from 'lucide-react';
import { LoadingState } from '../feedback/LoadingState';
import { ErrorState } from '../feedback/ErrorState';
import { EmptyState } from '../feedback/EmptyState';

export function StudentList({
  students,
  loading,
  error,
  isFiltered,
  busy = false,
  onRetry,
  onEdit,
  onRequestDelete,
}) {
  if (loading) {
    return <LoadingState message="Cargando estudiantes desde el servidor..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!students || students.length === 0) {
    return (
      <EmptyState
        title={isFiltered ? 'Sin coincidencias' : 'No hay estudiantes registrados'}
        message={
          isFiltered
            ? 'Prueba con otro nombre, apellido o código de estudiante.'
            : 'Registra el primer estudiante usando el formulario superior.'
        }
      />
    );
  }

  return (
    <div className="table-wrapper" tabIndex={0} role="region" aria-label="Tabla de estudiantes">
      <table className="data-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Estudiante</th>
            <th>Correo</th>
            <th>Carrera</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            return (
              <tr key={student.id}>
                <td>
                  <strong>{student.studentCode}</strong>
                </td>
                <td>
                  <div>{student.fullName}</div>
                  {student.phone && (
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {student.phone}
                    </div>
                  )}
                </td>
                <td>{student.email}</td>
                <td>{student.career}</td>
                <td>
                  <span className={`badge ${student.active ? 'badge-success' : 'badge-warning'}`}>
                    {student.active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onEdit(student)}
                      disabled={busy}
                      aria-label={`Editar a ${student.fullName}`}
                    >
                      <Pencil size={14} />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => onRequestDelete(student)}
                      disabled={busy}
                      aria-label={`Eliminar a ${student.fullName}`}
                    >
                      <Trash2 size={14} />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
