import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Users, BookOpen, ClipboardCheck, Award, ArrowRight } from 'lucide-react';
import { getDashboardSummary } from '../../services/dashboardService';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';

function formatAverage(score) {
  if (score === null || score === undefined) {
    return 'Sin notas';
  }
  const numeric = Number(score);
  return Number.isNaN(numeric) ? 'Sin notas' : numeric.toFixed(2);
}

function buildRoleStats(role, summary) {
  if (role === 'TEACHER') {
    return [
      {
        label: 'Mis cursos',
        value: summary.totalCourses,
        hint: 'Cursos asignados actualmente',
        icon: BookOpen,
      },
      {
        label: 'Estudiantes matriculados',
        value: summary.totalStudents,
        hint: 'Alumnos en tus cursos asignados',
        icon: GraduationCap,
      },
      {
        label: 'Calificaciones registradas',
        value: summary.totalGrades,
        hint: 'Evaluaciones emitidas',
        icon: ClipboardCheck,
      },
      {
        label: 'Promedio de notas',
        value: formatAverage(summary.averageScore),
        hint: 'Escala vigesimal (0 a 20)',
        icon: Award,
      },
    ];
  }

  if (role === 'STUDENT') {
    return [
      {
        label: 'Mis cursos',
        value: summary.totalCourses,
        hint: 'Cursos con matrícula activa',
        icon: BookOpen,
      },
      {
        label: 'Calificaciones registradas',
        value: summary.totalGrades,
        hint: 'Notas publicadas por docentes',
        icon: ClipboardCheck,
      },
      {
        label: 'Promedio general',
        value: formatAverage(summary.averageScore),
        hint: 'Escala vigesimal (0 a 20)',
        icon: Award,
      },
    ];
  }

  const adminStats = [
    {
      label: 'Estudiantes',
      value: summary.totalStudents,
      hint: 'Alumnos registrados en el sistema',
      icon: GraduationCap,
    },
    {
      label: 'Docentes',
      value: summary.totalTeachers,
      hint: 'Plana académica registrada',
      icon: Users,
    },
    {
      label: 'Cursos',
      value: summary.totalCourses,
      hint: 'Asignaturas del periodo activo',
      icon: BookOpen,
    },
    {
      label: 'Calificaciones registradas',
      value: summary.totalGrades,
      hint: 'Evaluaciones registradas',
      icon: ClipboardCheck,
    },
  ];

  if (summary.averageScore !== null && summary.averageScore !== undefined) {
    adminStats.push({
      label: 'Promedio general',
      value: formatAverage(summary.averageScore),
      hint: 'Promedio global de notas',
      icon: Award,
    });
  }

  return adminStats;
}

export function DashboardPage({ user }) {
  const role = user?.role || 'ADMIN';
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el resumen académico.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const stats = summary ? buildRoleStats(role, summary) : [];

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-heading">Hola, {user?.fullName || 'Usuario'}</h2>
          <p className="page-description">
            Resumen general de la actividad académica y accesos rápidos según tu perfil.
          </p>
        </div>
      </div>

      {loading ? (
        <section className="card">
          <LoadingState message="Cargando indicadores académicos..." />
        </section>
      ) : error ? (
        <section className="card">
          <ErrorState title="No se pudo cargar el panel" message={error} onRetry={loadSummary} />
        </section>
      ) : (
        <section className="stats-grid" aria-label="Indicadores principales">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="stat-card">
                <div>
                  <div className="stat-label">{stat.label}</div>
                  <div className="stat-value">{stat.value}</div>
                  <div className="stat-hint">{stat.hint}</div>
                </div>
                <div className="stat-icon" aria-hidden="true">
                  <Icon size={20} />
                </div>
              </div>
            );
          })}
        </section>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Accesos rápidos</h3>
            <p className="card-subtitle">Módulos habilitados para tu rol actual</p>
          </div>
        </div>
        <div className="quick-links-grid">
          {role === 'ADMIN' && (
            <>
              <Link to="/students" className="quick-link-card">
                <div>
                  <strong>Estudiantes</strong>
                  <div className="card-subtitle">Registrar, buscar y actualizar alumnos</div>
                </div>
                <ArrowRight size={18} />
              </Link>
              <Link to="/teachers" className="quick-link-card">
                <div>
                  <strong>Docentes</strong>
                  <div className="card-subtitle">Administrar docentes y departamentos</div>
                </div>
                <ArrowRight size={18} />
              </Link>
            </>
          )}
          <Link to="/courses" className="quick-link-card">
            <div>
              <strong>{role === 'ADMIN' ? 'Cursos' : 'Mis cursos'}</strong>
              <div className="card-subtitle">
                {role === 'ADMIN'
                  ? 'Administrar cursos, docentes y matrículas'
                  : 'Consultar cursos y asignaciones'}
              </div>
            </div>
            <ArrowRight size={18} />
          </Link>
          {role !== 'ADMIN' && (
            <Link to="/grades" className="quick-link-card">
              <div>
                <strong>{role === 'TEACHER' ? 'Calificaciones' : 'Mis calificaciones'}</strong>
                <div className="card-subtitle">
                  {role === 'TEACHER'
                    ? 'Registrar y actualizar notas'
                    : 'Revisar calificaciones obtenidas'}
                </div>
              </div>
              <ClipboardCheck size={18} />
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
