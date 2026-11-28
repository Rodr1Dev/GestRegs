import { useCallback, useEffect, useReducer, useState } from 'react';
import {
  createStudent,
  deleteStudent,
  getStudentById,
  getStudents,
  updateStudent,
} from '../services/studentService';
import {
  initialStudentState,
  STUDENT_OPERATIONS,
  studentReducer,
} from '../reducers/studentReducer';

export function useStudents() {
  const [students, setStudents] = useState([]);
  const [{ operation, listError }, dispatch] = useReducer(studentReducer, initialStudentState);

  const loadStudents = useCallback(async (signal) => {
    dispatch({ type: STUDENT_OPERATIONS.LIST });
    try {
      const data = await getStudents('', { signal });
      if (!signal?.aborted) {
        setStudents(data);
        dispatch({ type: 'finished' });
      }
    } catch (error) {
      if (!signal?.aborted) {
        dispatch({ type: 'finished', listError: error.message });
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadStudents(controller.signal);
    return () => controller.abort();
  }, [loadStudents]);

  async function runOperation(nextOperation, request) {
    dispatch({ type: nextOperation });
    try {
      return await request();
    } finally {
      dispatch({ type: 'finished' });
    }
  }

  return {
    students,
    operation,
    listError,
    reload: () => loadStudents(),
    readStudent: (id) => runOperation(STUDENT_OPERATIONS.READ, () => getStudentById(id)),
    addStudent: (payload) =>
      runOperation(STUDENT_OPERATIONS.ADD, async () => {
        const created = await createStudent(payload);
        setStudents((current) => [created, ...current]);
        return created;
      }),
    editStudent: (id, payload) =>
      runOperation(STUDENT_OPERATIONS.UPDATE, async () => {
        const updated = await updateStudent(id, payload);
        setStudents((current) => current.map((student) => (student.id === id ? updated : student)));
        return updated;
      }),
    removeStudent: (id) =>
      runOperation(STUDENT_OPERATIONS.DELETE, async () => {
        await deleteStudent(id);
        setStudents((current) => current.filter((student) => student.id !== id));
      }),
  };
}
