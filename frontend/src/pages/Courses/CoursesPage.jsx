import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  createCourse,
  deleteCourse,
  enrollStudent,
  getCourses,
  getCourseStudents,
  unenrollStudent,
  updateCourse,
} from '../../services/courseService';
import { getTeachers } from '../../services/teacherService';
import { getStudents } from '../../services/studentService';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Toast } from '../../components/feedback/Toast';
import { useToast } from '../../hooks/useToast';

const INITIAL_COURSE_VALUES = {
  courseCode: '',
  name: '',
  credits: '4',
  academicTerm: '2026-II',
  teacherId: '',
};

function validateCourse(values) {
  const errors = {};
  if (!values.courseCode.trim()) {
    errors.courseCode = 'El código del curso es obligatorio.';
  } else if (values.courseCode.trim().length > 30) {
    errors.courseCode = 'El código no puede exceder 30 caracteres.';
  }
  if (!values.name.trim()) {
    errors.name = 'El nombre del curso es obligatorio.';
  }
  const creditsNumber = Number(values.credits);
  if (!values.credits || Number.isNaN(creditsNumber) || !Number.isInteger(creditsNumber)) {
    errors.credits = 'Ingresa una cantidad válida de créditos.';
  } else if (creditsNumber < 1 || creditsNumber > 10) {
    errors.credits = 'Los créditos deben estar entre 1 y 10.';
  }
  if (!values.academicTerm.trim()) {
    errors.academicTerm = 'El periodo académico es obligatorio.';
  }
  return errors;
}

export function CoursesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isTeacher = user?.role === 'TEACHER';

  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Admin course form state
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [values, setValues] = useState(INITIAL_COURSE_VALUES);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Admin delete confirmation state
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Admin enrollment modal state
  const [enrollmentCourse, setEnrollmentCourse] = useState(null);
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [enrollmentLoading, setEnrollmentLoading] = useState(false);
  const [enrollmentError, setEnrollmentError] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [enrollmentBusy, setEnrollmentBusy] = useState(false);

  const { toasts, showToast, dismissToast } = useToast();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (isAdmin) {
        const [courseList, teacherList] = await Promise.all([getCourses(), getTeachers()]);
        setCourses(courseList);
        setTeachers(teacherList);
      } else {
        const courseList = await getCourses();
        setCourses(courseList);
      }
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los cursos.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredCourses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return courses;
    }
    return courses.filter((course) => {
      return (
        course.courseCode.toLowerCase().includes(query) ||
        course.name.toLowerCase().includes(query) ||
        course.academicTerm.toLowerCase().includes(query) ||
        (course.teacherName && course.teacherName.toLowerCase().includes(query))
      );
    });
  }, [courses, searchTerm]);

  const availableStudents = useMemo(() => {
    const enrolledIds = new Set(enrolledStudents.map((student) => student.id));
    return allStudents.filter((student) => !enrolledIds.has(student.id));
  }, [allStudents, enrolledStudents]);

  const handleOpenCreate = () => {
    setEditingCourse(null);
    setValues(INITIAL_COURSE_VALUES);
    setErrors({});
    setShowForm(true);
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setValues({
      courseCode: course.courseCode || '',
      name: course.name || '',
      credits: String(course.credits ?? 4),
      academicTerm: course.academicTerm || '2026-II',
      teacherId: course.teacherId ? String(course.teacherId) : '',
    });
    setErrors({});
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelForm = () => {
    setEditingCourse(null);
    setValues(INITIAL_COURSE_VALUES);
    setErrors({});
    setShowForm(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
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
    const validationErrors = validateCourse(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      courseCode: values.courseCode.trim(),
      name: values.name.trim(),
      credits: Number(values.credits),
      academicTerm: values.academicTerm.trim(),
      teacherId: values.teacherId ? Number(values.teacherId) : null,
    };

    setSubmitting(true);
    try {
      if (editingCourse) {
        const updated = await updateCourse(editingCourse.id, payload);
        setCourses((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        showToast(`Curso ${updated.name} actualizado correctamente.`, 'success');
      } else {
        const created = await createCourse(payload);
        setCourses((prev) => [created, ...prev]);
        showToast(`Curso ${created.name} creado correctamente.`, 'success');
      }
      handleCancelForm();
    } catch (err) {
      if (err.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      showToast(err.message || 'No se pudo guardar el curso.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete) {
      return;
    }
    setDeleting(true);
    try {
      await deleteCourse(courseToDelete.id);
      setCourses((prev) => prev.filter((item) => item.id !== courseToDelete.id));
      if (editingCourse?.id === courseToDelete.id) {
        handleCancelForm();
      }
      showToast(`Curso ${courseToDelete.name} eliminado correctamente.`, 'success');
      setCourseToDelete(null);
    } catch (err) {
      showToast(err.message || 'No se pudo eliminar el curso.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const openEnrollmentModal = async (course) => {
    setEnrollmentCourse(course);
    setSelectedStudentId('');
    setEnrollmentError('');
    setEnrollmentLoading(true);
    try {
      const [enrolled, students] = await Promise.all([getCourseStudents(course.id), getStudents()]);
      setEnrolledStudents(enrolled);
      setAllStudents(students);
    } catch (err) {
      setEnrollmentError(err.message || 'No se pudo cargar la matrícula del curso.');
    } finally {
      setEnrollmentLoading(false);
    }
  };

  const closeEnrollmentModal = () => {
    setEnrollmentCourse(null);
    setEnrolledStudents([]);
    setSelectedStudentId('');
    setEnrollmentError('');
  };

  const handleEnroll = async (event) => {
    event.preventDefault();
    if (!enrollmentCourse || !selectedStudentId) {
      return;
    }
    const studentId = Number(selectedStudentId);
    setEnrollmentBusy(true);
    try {
      await enrollStudent(enrollmentCourse.id, studentId);
      const enrolledStudent = allStudents.find((item) => item.id === studentId);
      const nextEnrolled = enrolledStudent
        ? [...enrolledStudents, enrolledStudent]
        : await getCourseStudents(enrollmentCourse.id);
      setEnrolledStudents(nextEnrolled);
      setSelectedStudentId('');
      setCourses((prev) =>
        prev.map((item) =>
          item.id === enrollmentCourse.id ? { ...item, enrolledCount: nextEnrolled.length } : item
        )
      );
      showToast('Estudiante matriculado correctamente.', 'success');
    } catch (err) {
      showToast(err.message || 'No se pudo matricular al estudiante.', 'error');
    } finally {
      setEnrollmentBusy(false);
    }
  };

  const handleUnenroll = async (student) => {
    if (!enrollmentCourse) {
      return;
    }
    setEnrollmentBusy(true);
    try {
      await unenrollStudent(enrollmentCourse.id, student.id);
      const nextEnrolled = enrolledStudents.filter((item) => item.id !== student.id);
      setEnrolledStudents(nextEnrolled);
      setCourses((prev) =>
        prev.map((item) =>
          item.id === enrollmentCourse.id ? { ...item, enrolledCount: nextEnrolled.length } : item
        )
      );
      showToast(`Matrícula de ${student.fullName} retirada.`, 'success');
    } catch (err) {
      showToast(err.message || 'No se pudo retirar la matrícula.', 'error');
    } finally {
      setEnrollmentBusy(false);
    }
  };

  const isFiltered = Boolean(searchTerm.trim());

  const pageTitle = isAdmin ? 'Cursos' : 'Mis cursos';
  const pageDescription = isAdmin
    ? 'Crea cursos, asigna docentes responsables y gestiona la matrícula de estudiantes.'
    : isTeacher
      ? 'Consulta los cursos asignados a tu carga académica actual.'
      : 'Consulta los cursos en los que te encuentras matriculado.';

  return (
    <>
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="page-header">
        <div>
          <h2 className="page-heading">{pageTitle}</h2>
          <p className="page-description">{pageDescription}</p>
        </div>
        {isAdmin && !showForm && (
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <Plus size={16} />
            <span>Nuevo curso</span>
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {editingCourse ? 'Editar curso' : 'Registrar nuevo curso'}
              </h3>
              <p className="card-subtitle">
                {editingCourse
                  ? `Modificando ${editingCourse.courseCode} - ${editingCourse.name}`
                  : 'Completa los datos académicos del curso.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="courseCode" className="form-label">
                  Código del curso<span className="form-required">*</span>
                </label>
                <input
                  id="courseCode"
                  name="courseCode"
                  type="text"
                  className={`form-input ${errors.courseCode ? 'input-error' : ''}`}
                  placeholder="Ej. SIS-401"
                  value={values.courseCode}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.courseCode)}
                />
                {errors.courseCode && <span className="field-error">{errors.courseCode}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="academicTerm" className="form-label">
                  Periodo académico<span className="form-required">*</span>
                </label>
                <input
                  id="academicTerm"
                  name="academicTerm"
                  type="text"
                  className={`form-input ${errors.academicTerm ? 'input-error' : ''}`}
                  placeholder="Ej. 2026-II"
                  value={values.academicTerm}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.academicTerm)}
                />
                {errors.academicTerm && <span className="field-error">{errors.academicTerm}</span>}
              </div>

              <div className="form-field full-width">
                <label htmlFor="name" className="form-label">
                  Nombre del curso<span className="form-required">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={`form-input ${errors.name ? 'input-error' : ''}`}
                  placeholder="Ej. Desarrollo de Aplicaciones Web"
                  value={values.name}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="credits" className="form-label">
                  Créditos (1 a 10)<span className="form-required">*</span>
                </label>
                <input
                  id="credits"
                  name="credits"
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  className={`form-input ${errors.credits ? 'input-error' : ''}`}
                  value={values.credits}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.credits)}
                />
                {errors.credits && <span className="field-error">{errors.credits}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="teacherId" className="form-label">
                  Docente asignado
                </label>
                <select
                  id="teacherId"
                  name="teacherId"
                  className={`form-select ${errors.teacherId ? 'input-error' : ''}`}
                  value={values.teacherId}
                  onChange={handleChange}
                  disabled={submitting}
                >
                  <option value="">Sin docente asignado</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.fullName} ({teacher.teacherCode})
                    </option>
                  ))}
                </select>
                {errors.teacherId && <span className="field-error">{errors.teacherId}</span>}
              </div>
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
                  {submitting ? 'Guardando...' : editingCourse ? 'Actualizar curso' : 'Crear curso'}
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
                placeholder="Buscar por código, nombre, periodo o docente..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                disabled={loading}
                aria-label="Buscar cursos"
              />
            </div>

            <div className="counter-badge" aria-live="polite">
              <BookOpen size={15} aria-hidden="true" />
              <span>
                {isFiltered
                  ? `${filteredCourses.length} de ${courses.length} cursos`
                  : `${courses.length} ${courses.length === 1 ? 'curso' : 'cursos'}`}
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Cargando cursos desde el servidor..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            title={isFiltered ? 'Sin coincidencias' : 'No hay cursos disponibles'}
            message={
              isFiltered
                ? 'Prueba con otro código, nombre de curso o periodo.'
                : isAdmin
                  ? 'Crea el primer curso usando el botón superior.'
                  : 'Aún no tienes cursos asignados en este periodo.'
            }
          />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Curso</th>
                  <th>Créditos</th>
                  <th>Periodo</th>
                  <th>Docente</th>
                  <th>Matriculados</th>
                  {isAdmin && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => {
                  const isRowBusy = deleting && courseToDelete?.id === course.id;
                  return (
                    <tr key={course.id}>
                      <td>
                        <strong>{course.courseCode}</strong>
                      </td>
                      <td>{course.name}</td>
                      <td>{course.credits}</td>
                      <td>
                        <span className="badge badge-purple">{course.academicTerm}</span>
                      </td>
                      <td>{course.teacherName || 'Sin asignar'}</td>
                      <td>
                        <span className="badge badge-success">
                          {course.enrolledCount}{' '}
                          {course.enrolledCount === 1 ? 'estudiante' : 'estudiantes'}
                        </span>
                      </td>
                      {isAdmin && (
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEnrollmentModal(course)}
                              disabled={isRowBusy}
                              aria-label={`Gestionar matrícula de ${course.name}`}
                            >
                              <Users size={14} />
                              <span>Matrícula</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleEdit(course)}
                              disabled={isRowBusy}
                              aria-label={`Editar curso ${course.name}`}
                            >
                              <Pencil size={14} />
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => setCourseToDelete(course)}
                              disabled={isRowBusy}
                              aria-label={`Eliminar curso ${course.name}`}
                            >
                              <Trash2 size={14} />
                              <span>Eliminar</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isAdmin && enrollmentCourse && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enrollment-modal-title"
        >
          <div className="modal-card modal-lg">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <h2 id="enrollment-modal-title" className="modal-title" style={{ marginBottom: 4 }}>
                  Matrícula: {enrollmentCourse.courseCode} - {enrollmentCourse.name}
                </h2>
                <p className="modal-description">
                  Periodo {enrollmentCourse.academicTerm} · {enrolledStudents.length}{' '}
                  {enrolledStudents.length === 1
                    ? 'estudiante matriculado'
                    : 'estudiantes matriculados'}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={closeEnrollmentModal}
                aria-label="Cerrar ventana de matrícula"
              >
                <X size={18} />
              </button>
            </div>

            {enrollmentLoading ? (
              <LoadingState message="Cargando estudiantes matriculados..." />
            ) : enrollmentError ? (
              <ErrorState
                message={enrollmentError}
                onRetry={() => openEnrollmentModal(enrollmentCourse)}
              />
            ) : (
              <>
                <form
                  onSubmit={handleEnroll}
                  style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}
                >
                  <select
                    className="form-select"
                    style={{ flex: 1, minWidth: 220 }}
                    value={selectedStudentId}
                    onChange={(event) => setSelectedStudentId(event.target.value)}
                    disabled={enrollmentBusy || availableStudents.length === 0}
                    aria-label="Seleccionar estudiante para matricular"
                  >
                    <option value="">
                      {availableStudents.length === 0
                        ? 'Todos los estudiantes ya están matriculados'
                        : 'Selecciona un estudiante para matricular...'}
                    </option>
                    {availableStudents.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.studentCode} - {student.fullName} ({student.career})
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={enrollmentBusy || !selectedStudentId}
                  >
                    <UserPlus size={16} />
                    <span>{enrollmentBusy ? 'Procesando...' : 'Matricular'}</span>
                  </button>
                </form>

                {enrolledStudents.length === 0 ? (
                  <EmptyState
                    title="Sin estudiantes matriculados"
                    message="Selecciona un estudiante en el desplegable superior para matricularlo en este curso."
                  />
                ) : (
                  <div className="table-wrapper" style={{ maxHeight: 320, overflowY: 'auto' }}>
                    <table className="data-table" style={{ minWidth: 480 }}>
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Estudiante</th>
                          <th>Carrera</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {enrolledStudents.map((student) => (
                          <tr key={student.id}>
                            <td>
                              <strong>{student.studentCode}</strong>
                            </td>
                            <td>{student.fullName}</td>
                            <td>{student.career}</td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() => handleUnenroll(student)}
                                disabled={enrollmentBusy}
                                aria-label={`Retirar a ${student.fullName}`}
                              >
                                <UserMinus size={14} />
                                <span>Retirar</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeEnrollmentModal}
                disabled={enrollmentBusy}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(courseToDelete)}
        title="Eliminar curso"
        description={
          courseToDelete
            ? `¿Seguro que deseas eliminar el curso ${courseToDelete.courseCode} - ${courseToDelete.name}? Se eliminarán también sus matrículas y calificaciones asociadas.`
            : ''
        }
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setCourseToDelete(null)}
      />
    </>
  );
}
