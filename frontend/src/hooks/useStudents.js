import { useCallback, useEffect, useReducer } from 'react';
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from '../services/studentService';
import { initialStudentState, STUDENT_ACTIONS, studentReducer } from '../reducers/studentReducer';

export function useStudents() {
  const [state, dispatch] = useReducer(studentReducer, initialStudentState);

  const loadStudents = useCallback(async () => {
    dispatch({ type: STUDENT_ACTIONS.FETCH_START });
    try {
      const data = await getStudents();
      dispatch({ type: STUDENT_ACTIONS.FETCH_SUCCESS, payload: data });
    } catch (err) {
      dispatch({
        type: STUDENT_ACTIONS.FETCH_ERROR,
        payload: err.message || 'No se pudo obtener la lista de estudiantes.',
      });
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const addStudent = useCallback(async (payload) => {
    const created = await createStudent(payload);
    dispatch({ type: STUDENT_ACTIONS.ADD_STUDENT, payload: created });
    return created;
  }, []);

  const editStudent = useCallback(async (id, payload) => {
    const updated = await updateStudent(id, payload);
    dispatch({ type: STUDENT_ACTIONS.UPDATE_STUDENT, payload: updated });
    return updated;
  }, []);

  const removeStudent = useCallback(async (id) => {
    await deleteStudent(id);
    dispatch({ type: STUDENT_ACTIONS.DELETE_STUDENT, payload: id });
  }, []);

  return {
    students: state.items,
    loading: state.loading,
    error: state.error,
    reload: loadStudents,
    addStudent,
    editStudent,
    removeStudent,
  };
}
