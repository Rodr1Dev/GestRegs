import { useMemo, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useStudents } from '../../hooks/useStudents';
import { STUDENT_OPERATIONS } from '../../reducers/studentReducer';
import { StudentForm } from '../../components/students/StudentForm';
import { StudentList } from '../../components/students/StudentList';
import { StudentSearch } from '../../components/students/StudentSearch';
import { StudentCounter } from '../../components/students/StudentCounter';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Toast } from '../../components/feedback/Toast';
import { useToast } from '../../hooks/useToast';

export function StudentsPage() {
  const {
    students,
    operation,
    listError,
    reload,
    readStudent,
    addStudent,
    editStudent,
    removeStudent,
  } = useStudents();
  const loading = operation === STUDENT_OPERATIONS.LIST;
  const reading = operation === STUDENT_OPERATIONS.READ;
  const submitting =
    operation === STUDENT_OPERATIONS.ADD || operation === STUDENT_OPERATIONS.UPDATE;
  const deleting = operation === STUDENT_OPERATIONS.DELETE;
  const busy = operation !== null;

  // Client-only UI state lifted to the common ancestor shared by search, counter, form and list
  const [searchTerm, setSearchTerm] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [serverFieldErrors, setServerFieldErrors] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);

  const { toasts, showToast, dismissToast } = useToast();

  const filteredStudents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return students;
    }
    return students.filter((student) => {
      const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
      return (
        fullName.includes(query) ||
        student.studentCode.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query) ||
        student.career.toLowerCase().includes(query)
      );
    });
  }, [students, searchTerm]);

  const handleOpenCreate = () => {
    setEditingStudent(null);
    setServerFieldErrors(null);
    setShowForm(true);
  };

  const handleEdit = async (student) => {
    try {
      const current = await readStudent(student.id);
      setEditingStudent(current);
      setServerFieldErrors(null);
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      showToast(err.message || 'No se pudo consultar el estudiante.', 'error');
    }
  };

  const handleCancelForm = () => {
    setEditingStudent(null);
    setServerFieldErrors(null);
    setShowForm(false);
  };

  const handleSave = async (payload) => {
    setServerFieldErrors(null);
    try {
      if (editingStudent) {
        const updated = await editStudent(editingStudent.id, payload);
        showToast(`Estudiante ${updated.fullName} actualizado correctamente.`, 'success');
        setEditingStudent(null);
        setShowForm(false);
      } else {
        const created = await addStudent(payload);
        showToast(`Estudiante ${created.fullName} registrado correctamente.`, 'success');
        setShowForm(false);
      }
      return true;
    } catch (err) {
      if (err.fieldErrors) {
        setServerFieldErrors(err.fieldErrors);
      }
      showToast(err.message || 'No se pudo guardar el estudiante.', 'error');
      return false;
    }
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) {
      return;
    }
    try {
      await removeStudent(studentToDelete.id);
      if (editingStudent?.id === studentToDelete.id) {
        setEditingStudent(null);
        setShowForm(false);
      }
      showToast(`Estudiante ${studentToDelete.fullName} eliminado correctamente.`, 'success');
      setStudentToDelete(null);
    } catch (err) {
      showToast(err.message || 'No se pudo eliminar el estudiante.', 'error');
    }
  };

  return (
    <>
      <Toast toasts={toasts} onDismiss={dismissToast} />

      <div className="page-header">
        <div>
          <h2 className="page-heading">Estudiantes</h2>
          <p className="page-description">
            Registra, consulta, busca, actualiza y elimina estudiantes persistidos en PostgreSQL.
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleOpenCreate}
            disabled={busy || Boolean(listError)}
          >
            <UserPlus size={16} />
            <span>Nuevo estudiante</span>
          </button>
        )}
      </div>

      {showForm && (
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {editingStudent ? 'Editar estudiante' : 'Registrar nuevo estudiante'}
              </h3>
              <p className="card-subtitle">
                {editingStudent
                  ? `Modificando los datos de ${editingStudent.fullName}`
                  : 'Completa los campos obligatorios para registrar al estudiante.'}
              </p>
            </div>
          </div>
          <StudentForm
            initialStudent={editingStudent}
            submitting={submitting}
            serverFieldErrors={serverFieldErrors}
            onSubmit={handleSave}
            onCancel={handleCancelForm}
          />
        </section>
      )}

      <section className="card">
        {reading && (
          <p className="card-subtitle" role="status">
            Cargando datos del estudiante…
          </p>
        )}
        <div className="card-header">
          <div className="toolbar" style={{ width: '100%' }}>
            <StudentSearch value={searchTerm} onChange={setSearchTerm} disabled={loading} />
            <StudentCounter
              totalCount={students.length}
              filteredCount={filteredStudents.length}
              isFiltered={Boolean(searchTerm.trim())}
            />
          </div>
        </div>

        <StudentList
          students={filteredStudents}
          loading={loading}
          error={listError}
          isFiltered={Boolean(searchTerm.trim())}
          busy={busy || showForm}
          onRetry={reload}
          onEdit={handleEdit}
          onRequestDelete={setStudentToDelete}
        />
      </section>

      <ConfirmDialog
        open={Boolean(studentToDelete)}
        title="Eliminar estudiante"
        description={
          studentToDelete
            ? `¿Seguro que deseas eliminar a ${studentToDelete.fullName} (${studentToDelete.studentCode})? Esta acción no se puede deshacer.`
            : ''
        }
        confirmLabel="Sí, eliminar"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </>
  );
}
