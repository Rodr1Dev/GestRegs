import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Save, Search, Trash2, UserPlus, Users, X } from 'lucide-react';
import {
  createTeacher,
  deleteTeacher,
  getTeachers,
  updateTeacher,
} from '../../services/teacherService';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Toast } from '../../components/feedback/Toast';
import { useToast } from '../../hooks/useToast';

const INITIAL_VALUES = {
  teacherCode: '',
  firstName: '',
  lastName: '',
  email: '',
  department: '',
  specialty: '',
  active: true,
};

function validateTeacher(values) {
  const errors = {};
  if (!values.teacherCode.trim()) {
    errors.teacherCode = 'El código de docente es obligatorio.';
  } else if (values.teacherCode.trim().length > 30) {
    errors.teacherCode = 'El código no puede exceder 30 caracteres.';
  }
  if (!values.firstName.trim()) {
    errors.firstName = 'El nombre es obligatorio.';
  }
  if (!values.lastName.trim()) {
    errors.lastName = 'El apellido es obligatorio.';
  }
  if (!values.email.trim()) {
    errors.email = 'El correo electrónico es obligatorio.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }
  if (!values.department.trim()) {
    errors.department = 'El departamento es obligatorio.';
  }
  if (values.specialty.trim().length > 120) {
    errors.specialty = 'La especialidad no puede exceder 120 caracteres.';
  }
  return errors;
}

export function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [teacherToDelete, setTeacherToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { toasts, showToast, dismissToast } = useToast();

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTeachers();
      setTeachers(data);
    } catch (err) {
      setError(err.message || 'No se pudo cargar la lista de docentes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  const filteredTeachers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return teachers;
    }
    return teachers.filter((teacher) => {
      const fullName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
      return (
        fullName.includes(query) ||
        teacher.teacherCode.toLowerCase().includes(query) ||
        teacher.department.toLowerCase().includes(query) ||
        (teacher.specialty && teacher.specialty.toLowerCase().includes(query)) ||
        teacher.email.toLowerCase().includes(query)
      );
    });
  }, [teachers, searchTerm]);

  const handleOpenCreate = () => {
    setEditingTeacher(null);
    setValues(INITIAL_VALUES);
    setErrors({});
    setShowForm(true);
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setValues({
      teacherCode: teacher.teacherCode || '',
      firstName: teacher.firstName || '',
      lastName: teacher.lastName || '',
      email: teacher.email || '',
      department: teacher.department || '',
      specialty: teacher.specialty || '',
      active: teacher.active ?? true,
    });
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setEditingTeacher(null);
    setValues(INITIAL_VALUES);
    setErrors({});
    setShowForm(false);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateTeacher(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      teacherCode: values.teacherCode.trim(),
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      department: values.department.trim(),
      specialty: values.specialty.trim() || null,
      active: values.active,
    };

    setSubmitting(true);
    try {
      if (editingTeacher) {
        const updated = await updateTeacher(editingTeacher.id, payload);
        setTeachers((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        showToast(`Docente ${updated.fullName} actualizado correctamente.`, 'success');
      } else {
        const created = await createTeacher(payload);
        setTeachers((prev) => [created, ...prev]);
        showToast(`Docente ${created.fullName} registrado correctamente.`, 'success');
      }
      handleCancelForm();
    } catch (err) {
      if (err.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      showToast(err.message || 'No se pudo guardar el docente.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!teacherToDelete) {
      return;
    }
    setDeleting(true);
    try {
      await deleteTeacher(teacherToDelete.id);
      setTeachers((prev) => prev.filter((item) => item.id !== teacherToDelete.id));
      if (editingTeacher?.id === teacherToDelete.id) {
        handleCancelForm();
      }
      showToast(`Docente ${teacherToDelete.fullName} eliminado correctamente.`, 'success');
      setTeacherToDelete(null);
    } catch (err) {
      showToast(err.message || 'No se pudo eliminar el docente.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const isFiltered = Boolean(searchTerm.trim());

  return (
    <>
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="page-header">
        <div>
          <h2 className="page-heading">Docentes</h2>
          <p className="page-description">
            Registra, consulta, actualiza y administra la plana académica de la institución.
          </p>
        </div>
        {!showForm && (
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <UserPlus size={16} />
            <span>Nuevo docente</span>
          </button>
        )}
      </div>

      {showForm && (
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {editingTeacher ? 'Editar docente' : 'Registrar nuevo docente'}
              </h3>
              <p className="card-subtitle">
                {editingTeacher
                  ? `Modificando los datos de ${editingTeacher.fullName}`
                  : 'Completa los campos obligatorios para registrar al docente.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="teacherCode" className="form-label">
                  Código de docente<span className="form-required">*</span>
                </label>
                <input
                  id="teacherCode"
                  name="teacherCode"
                  type="text"
                  className={`form-input ${errors.teacherCode ? 'input-error' : ''}`}
                  placeholder="Ej. DOC-2026-001"
                  value={values.teacherCode}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.teacherCode)}
                />
                {errors.teacherCode && <span className="field-error">{errors.teacherCode}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="department" className="form-label">
                  Departamento académico<span className="form-required">*</span>
                </label>
                <input
                  id="department"
                  name="department"
                  type="text"
                  className={`form-input ${errors.department ? 'input-error' : ''}`}
                  placeholder="Ej. Ingeniería de Software"
                  value={values.department}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.department)}
                />
                {errors.department && <span className="field-error">{errors.department}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="firstName" className="form-label">
                  Nombres<span className="form-required">*</span>
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  className={`form-input ${errors.firstName ? 'input-error' : ''}`}
                  placeholder="Nombres del docente"
                  value={values.firstName}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.firstName)}
                />
                {errors.firstName && <span className="field-error">{errors.firstName}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="lastName" className="form-label">
                  Apellidos<span className="form-required">*</span>
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  className={`form-input ${errors.lastName ? 'input-error' : ''}`}
                  placeholder="Apellidos del docente"
                  value={values.lastName}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.lastName)}
                />
                {errors.lastName && <span className="field-error">{errors.lastName}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="email" className="form-label">
                  Correo institucional<span className="form-required">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-input ${errors.email ? 'input-error' : ''}`}
                  placeholder="nombre.apellido@unmsm.edu.pe"
                  value={values.email}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="specialty" className="form-label">
                  Especialidad
                </label>
                <input
                  id="specialty"
                  name="specialty"
                  type="text"
                  className={`form-input ${errors.specialty ? 'input-error' : ''}`}
                  placeholder="Ej. Arquitectura de Sistemas"
                  value={values.specialty}
                  onChange={handleChange}
                  disabled={submitting}
                />
                {errors.specialty && <span className="field-error">{errors.specialty}</span>}
              </div>

              {editingTeacher && (
                <div className="form-field full-width">
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="checkbox"
                      name="active"
                      checked={values.active}
                      onChange={handleChange}
                      disabled={submitting}
                    />
                    <span className="form-label">Docente activo</span>
                  </label>
                </div>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancelForm}
                disabled={submitting}
              >
                <X size={16} />
                <span>Cancelar</span>
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Save size={16} />
                <span>
                  {submitting
                    ? 'Guardando...'
                    : editingTeacher
                      ? 'Actualizar docente'
                      : 'Registrar docente'}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="card">
        <div className="card-header">
          <div className="toolbar" style={{ width: '100%' }}>
            <div className="search-box">
              <Search size={16} className="search-icon" aria-hidden="true" />
              <input
                type="search"
                className="search-input"
                placeholder="Buscar por nombre, código o departamento..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                disabled={loading}
                aria-label="Buscar docentes"
              />
            </div>

            <div className="counter-badge" aria-live="polite">
              <Users size={15} aria-hidden="true" />
              <span>
                {isFiltered
                  ? `${filteredTeachers.length} de ${teachers.length} docentes`
                  : `${teachers.length} ${teachers.length === 1 ? 'docente' : 'docentes'}`}
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Cargando docentes desde el servidor..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadTeachers} />
        ) : filteredTeachers.length === 0 ? (
          <EmptyState
            title={isFiltered ? 'Sin coincidencias' : 'No hay docentes registrados'}
            message={
              isFiltered
                ? 'Prueba con otro nombre, código o departamento académico.'
                : 'Registra el primer docente usando el botón superior.'
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Docente</th>
                  <th>Correo</th>
                  <th>Departamento</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.map((teacher) => {
                  const isRowBusy = deleting && teacherToDelete?.id === teacher.id;
                  return (
                    <tr key={teacher.id}>
                      <td>
                        <strong>{teacher.teacherCode}</strong>
                      </td>
                      <td>
                        <div>{teacher.fullName}</div>
                        {teacher.specialty && (
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                            {teacher.specialty}
                          </div>
                        )}
                      </td>
                      <td>{teacher.email}</td>
                      <td>{teacher.department}</td>
                      <td>
                        <span
                          className={`badge ${teacher.active ? 'badge-success' : 'badge-warning'}`}
                        >
                          {teacher.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleEdit(teacher)}
                            disabled={isRowBusy}
                            aria-label={`Editar a ${teacher.fullName}`}
                          >
                            <Pencil size={14} />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => setTeacherToDelete(teacher)}
                            disabled={isRowBusy}
                            aria-label={`Eliminar a ${teacher.fullName}`}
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
        )}
      </section>

      <ConfirmDialog
        open={Boolean(teacherToDelete)}
        title="Eliminar docente"
        description={
          teacherToDelete
            ? `¿Seguro que deseas eliminar a ${teacherToDelete.fullName} (${teacherToDelete.teacherCode})? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTeacherToDelete(null)}
      />
    </>
  );
}
