import { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, Pencil, Save, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getCourses, getCourseStudents } from '../../services/courseService';
import { getGrades, recordGrade } from '../../services/gradeService';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { EmptyState } from '../../components/feedback/EmptyState';
import { Toast } from '../../components/feedback/Toast';
import { useToast } from '../../hooks/useToast';

function formatScore(score) {
  const numeric = Number(score);
  return Number.isNaN(numeric) ? '-' : numeric.toFixed(2);
}

function isPassedGrade(grade) {
  if (typeof grade.passed === 'boolean') {
    return grade.passed;
  }
  return Number(grade.score) >= 11;
}

function validateGradeForm(values) {
  const errors = {};
  if (!values.studentId) {
    errors.studentId = 'Selecciona un estudiante matriculado.';
  }
  if (!values.academicTerm.trim()) {
    errors.academicTerm = 'El periodo académico es obligatorio.';
  }
  if (values.score === '' || values.score === null) {
    errors.score = 'La calificación es obligatoria.';
  } else {
    const numeric = Number(values.score);
    if (Number.isNaN(numeric) || numeric < 0 || numeric > 20) {
      errors.score = 'La calificación debe estar entre 0.00 y 20.00.';
    }
  }
  if (values.observations.trim().length > 300) {
    errors.observations = 'Las observaciones no pueden exceder 300 caracteres.';
  }
  return errors;
}

function TeacherGradesView() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [coursesError, setCoursesError] = useState('');

  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [courseDataLoading, setCourseDataLoading] = useState(false);
  const [courseDataError, setCourseDataError] = useState('');

  const [values, setValues] = useState({
    studentId: '',
    score: '',
    academicTerm: '2026-II',
    observations: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const { toasts, showToast, dismissToast } = useToast();

  const selectedCourse = useMemo(
    () => courses.find((course) => String(course.id) === String(selectedCourseId)) || null,
    [courses, selectedCourseId]
  );

  const loadCourses = useCallback(async () => {
    setCoursesLoading(true);
    setCoursesError('');
    try {
      const data = await getCourses();
      setCourses(data);
      if (data.length > 0) {
        setSelectedCourseId((prev) =>
          prev && data.some((course) => String(course.id) === String(prev))
            ? prev
            : String(data[0].id)
        );
      } else {
        setSelectedCourseId('');
      }
    } catch (err) {
      setCoursesError(err.message || 'No se pudieron cargar tus cursos asignados.');
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const loadCourseDetails = useCallback(async (courseId, term) => {
    if (!courseId) {
      setStudents([]);
      setGrades([]);
      return;
    }
    setCourseDataLoading(true);
    setCourseDataError('');
    try {
      const [enrolledList, gradeList] = await Promise.all([
        getCourseStudents(courseId),
        getGrades(courseId),
      ]);
      setStudents(enrolledList);
      setGrades(gradeList);
      setValues({
        studentId: '',
        score: '',
        academicTerm: term || '2026-II',
        observations: '',
      });
      setErrors({});
    } catch (err) {
      setCourseDataError(err.message || 'No se pudo cargar la información del curso.');
    } finally {
      setCourseDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      loadCourseDetails(selectedCourseId, selectedCourse?.academicTerm);
    }
  }, [selectedCourseId, selectedCourse?.academicTerm, loadCourseDetails]);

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

  const handleEditGrade = (grade) => {
    setValues({
      studentId: String(grade.studentId),
      score: formatScore(grade.score),
      academicTerm: grade.academicTerm || selectedCourse?.academicTerm || '2026-II',
      observations: grade.observations || '',
    });
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForm = () => {
    setValues({
      studentId: '',
      score: '',
      academicTerm: selectedCourse?.academicTerm || '2026-II',
      observations: '',
    });
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedCourseId) {
      return;
    }
    const validationErrors = validateGradeForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      studentId: Number(values.studentId),
      courseId: Number(selectedCourseId),
      academicTerm: values.academicTerm.trim(),
      score: Number(Number(values.score).toFixed(2)),
      observations: values.observations.trim() || null,
    };

    setSubmitting(true);
    try {
      const saved = await recordGrade(payload);
      setGrades((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
      });
      showToast(
        `Calificación de ${saved.studentName} registrada (${formatScore(saved.score)}).`,
        'success'
      );
      handleResetForm();
    } catch (err) {
      if (err.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      }
      showToast(err.message || 'No se pudo registrar la calificación.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="page-header">
        <div>
          <h2 className="page-heading">Calificaciones</h2>
          <p className="page-description">
            Selecciona uno de tus cursos asignados para registrar o actualizar las notas de los
            estudiantes matriculados.
          </p>
        </div>
      </div>

      {coursesLoading ? (
        <section className="card">
          <LoadingState message="Cargando tus cursos asignados..." />
        </section>
      ) : coursesError ? (
        <section className="card">
          <ErrorState message={coursesError} onRetry={loadCourses} />
        </section>
      ) : courses.length === 0 ? (
        <section className="card">
          <EmptyState
            title="No tienes cursos asignados"
            message="Cuando un administrador te asigne cursos, podrás registrar calificaciones aquí."
          />
        </section>
      ) : (
        <>
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Curso seleccionado</h3>
                <p className="card-subtitle">
                  Elige el curso para consultar estudiantes matriculados y registrar notas.
                </p>
              </div>
            </div>

            <div className="form-field" style={{ maxWidth: 480 }}>
              <label htmlFor="courseSelector" className="form-label">
                Curso asignado
              </label>
              <select
                id="courseSelector"
                className="form-select"
                value={selectedCourseId}
                onChange={(event) => setSelectedCourseId(event.target.value)}
                disabled={courseDataLoading}
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.courseCode} - {course.name} ({course.academicTerm})
                  </option>
                ))}
              </select>
            </div>
          </section>

          {courseDataLoading ? (
            <section className="card">
              <LoadingState message="Cargando estudiantes y calificaciones del curso..." />
            </section>
          ) : courseDataError ? (
            <section className="card">
              <ErrorState
                message={courseDataError}
                onRetry={() => loadCourseDetails(selectedCourseId, selectedCourse?.academicTerm)}
              />
            </section>
          ) : (
            <>
              <section className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Registrar o actualizar calificación</h3>
                    <p className="card-subtitle">
                      Si el estudiante ya tiene nota en el mismo periodo, se actualizará
                      automáticamente.
                    </p>
                  </div>
                </div>

                {students.length === 0 ? (
                  <EmptyState
                    title="Sin estudiantes matriculados"
                    message="Este curso aún no tiene estudiantes matriculados. Solicita a administración registrar la matrícula."
                  />
                ) : (
                  <form onSubmit={handleSubmit} noValidate>
                    <div className="form-grid">
                      <div className="form-field">
                        <label htmlFor="studentId" className="form-label">
                          Estudiante<span className="form-required">*</span>
                        </label>
                        <select
                          id="studentId"
                          name="studentId"
                          className={`form-select ${errors.studentId ? 'input-error' : ''}`}
                          value={values.studentId}
                          onChange={handleChange}
                          disabled={submitting}
                          aria-invalid={Boolean(errors.studentId)}
                        >
                          <option value="">Selecciona un estudiante...</option>
                          {students.map((student) => (
                            <option key={student.id} value={student.id}>
                              {student.studentCode} - {student.fullName}
                            </option>
                          ))}
                        </select>
                        {errors.studentId && (
                          <span className="field-error">{errors.studentId}</span>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="score" className="form-label">
                          Nota (0.00 a 20.00)<span className="form-required">*</span>
                        </label>
                        <input
                          id="score"
                          name="score"
                          type="number"
                          min={0}
                          max={20}
                          step="0.01"
                          className={`form-input ${errors.score ? 'input-error' : ''}`}
                          placeholder="Ej. 16.50"
                          value={values.score}
                          onChange={handleChange}
                          disabled={submitting}
                          aria-invalid={Boolean(errors.score)}
                        />
                        {errors.score && <span className="field-error">{errors.score}</span>}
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
                        {errors.academicTerm && (
                          <span className="field-error">{errors.academicTerm}</span>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="observations" className="form-label">
                          Observaciones
                        </label>
                        <input
                          id="observations"
                          name="observations"
                          type="text"
                          className={`form-input ${errors.observations ? 'input-error' : ''}`}
                          placeholder="Comentario breve sobre el desempeño (opcional)"
                          value={values.observations}
                          onChange={handleChange}
                          disabled={submitting}
                        />
                        {errors.observations && (
                          <span className="field-error">{errors.observations}</span>
                        )}
                      </div>
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleResetForm}
                        disabled={submitting}
                      >
                        <X size={16} />
                        <span>Limpiar</span>
                      </button>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>
                        <Save size={16} />
                        <span>{submitting ? 'Guardando...' : 'Guardar calificación'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </section>

              <section className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Notas registradas en el curso</h3>
                    <p className="card-subtitle">
                      {selectedCourse
                        ? `${selectedCourse.courseCode} - ${selectedCourse.name}`
                        : ''}
                    </p>
                  </div>
                  <div className="counter-badge">
                    <ClipboardCheck size={15} aria-hidden="true" />
                    <span>
                      {grades.length} {grades.length === 1 ? 'calificación' : 'calificaciones'}
                    </span>
                  </div>
                </div>

                {grades.length === 0 ? (
                  <EmptyState
                    title="Sin calificaciones registradas"
                    message="Registra la primera calificación usando el formulario superior."
                  />
                ) : (
                  <div className="table-wrapper">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Estudiante</th>
                          <th>Periodo</th>
                          <th>Nota</th>
                          <th>Estado</th>
                          <th>Observaciones</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {grades.map((grade) => {
                          const passed = isPassedGrade(grade);
                          return (
                            <tr key={grade.id}>
                              <td>
                                <strong>{grade.studentCode}</strong>
                              </td>
                              <td>{grade.studentName}</td>
                              <td>
                                <span className="badge badge-purple">{grade.academicTerm}</span>
                              </td>
                              <td>
                                <strong>{formatScore(grade.score)}</strong>
                              </td>
                              <td>
                                <span
                                  className={`badge ${passed ? 'badge-success' : 'badge-danger'}`}
                                >
                                  {passed ? 'Aprobado' : 'Desaprobado'}
                                </span>
                              </td>
                              <td>{grade.observations || '-'}</td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => handleEditGrade(grade)}
                                  aria-label={`Editar nota de ${grade.studentName}`}
                                >
                                  <Pencil size={14} />
                                  <span>Editar</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}

function StudentGradesView() {
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGrades = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getGrades();
      setGrades(data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar tus calificaciones.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGrades();
  }, [loadGrades]);

  const summary = useMemo(() => {
    if (grades.length === 0) {
      return { average: null, approvedCount: 0 };
    }
    const total = grades.reduce((acc, item) => acc + Number(item.score || 0), 0);
    const approvedCount = grades.filter(isPassedGrade).length;
    return {
      average: (total / grades.length).toFixed(2),
      approvedCount,
    };
  }, [grades]);

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Mis calificaciones</h2>
          <p className="page-description">
            Consulta el historial de notas registradas por tus docentes y tu promedio general.
          </p>
        </div>
      </div>

      {loading ? (
        <section className="card">
          <LoadingState message="Cargando tus calificaciones..." />
        </section>
      ) : error ? (
        <section className="card">
          <ErrorState message={error} onRetry={loadGrades} />
        </section>
      ) : (
        <>
          <section className="stats-grid" aria-label="Resumen de calificaciones">
            <div className="stat-card">
              <div>
                <div className="stat-label">Promedio general</div>
                <div className="stat-value">{summary.average ?? 'Sin notas'}</div>
                <div className="stat-hint">Escala vigesimal (0 a 20)</div>
              </div>
              <div className="stat-icon" aria-hidden="true">
                <Award size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Calificaciones registradas</div>
                <div className="stat-value">{grades.length}</div>
                <div className="stat-hint">Cursos evaluados</div>
              </div>
              <div className="stat-icon" aria-hidden="true">
                <ClipboardCheck size={20} />
              </div>
            </div>

            <div className="stat-card">
              <div>
                <div className="stat-label">Cursos aprobados</div>
                <div className="stat-value">{summary.approvedCount}</div>
                <div className="stat-hint">Nota mínima aprobatoria: 11.00</div>
              </div>
              <div className="stat-icon" aria-hidden="true">
                <CheckCircle2 size={20} />
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Detalle de calificaciones</h3>
                <p className="card-subtitle">Resultados publicados por asignatura y periodo</p>
              </div>
            </div>

            {grades.length === 0 ? (
              <EmptyState
                title="Aún no tienes calificaciones"
                message="Cuando tus docentes registren tus notas aparecerán aquí."
              />
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Curso</th>
                      <th>Periodo</th>
                      <th>Nota</th>
                      <th>Estado</th>
                      <th>Observaciones</th>
                      <th>Docente</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map((grade) => {
                      const passed = isPassedGrade(grade);
                      return (
                        <tr key={grade.id}>
                          <td>
                            <strong>{grade.courseCode}</strong>
                            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                              {grade.courseName}
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-purple">{grade.academicTerm}</span>
                          </td>
                          <td>
                            <strong>{formatScore(grade.score)}</strong>
                          </td>
                          <td>
                            <span className={`badge ${passed ? 'badge-success' : 'badge-danger'}`}>
                              {passed ? 'Aprobado' : 'Desaprobado'}
                            </span>
                          </td>
                          <td>{grade.observations || '-'}</td>
                          <td>{grade.recordedByName || '-'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}

export function GradesPage() {
  const { user } = useAuth();

  if (user?.role === 'TEACHER') {
    return <TeacherGradesView />;
  }

  return <StudentGradesView />;
}
