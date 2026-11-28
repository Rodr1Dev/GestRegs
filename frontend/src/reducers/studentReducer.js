export const STUDENT_ACTIONS = {
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
  ADD_STUDENT: 'ADD_STUDENT',
  UPDATE_STUDENT: 'UPDATE_STUDENT',
  DELETE_STUDENT: 'DELETE_STUDENT',
};

export const initialStudentState = {
  items: [],
  loading: true,
  error: '',
};

/**
 * Coordinates server-synced student collection transitions in one place so loading,
 * error, and CRUD mutations never diverge into inconsistent UI states.
 */
export function studentReducer(state, action) {
  switch (action.type) {
    case STUDENT_ACTIONS.FETCH_START:
      return {
        ...state,
        loading: true,
        error: '',
      };
    case STUDENT_ACTIONS.FETCH_SUCCESS:
      return {
        items: Array.isArray(action.payload) ? action.payload : [],
        loading: false,
        error: '',
      };
    case STUDENT_ACTIONS.FETCH_ERROR:
      return {
        ...state,
        loading: false,
        error: action.payload || 'No se pudo obtener la lista de estudiantes.',
      };
    case STUDENT_ACTIONS.ADD_STUDENT:
      return {
        ...state,
        items: [action.payload, ...state.items],
        error: '',
      };
    case STUDENT_ACTIONS.UPDATE_STUDENT:
      return {
        ...state,
        items: state.items.map((item) => (item.id === action.payload.id ? action.payload : item)),
        error: '',
      };
    case STUDENT_ACTIONS.DELETE_STUDENT:
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
        error: '',
      };
    default:
      return state;
  }
}
