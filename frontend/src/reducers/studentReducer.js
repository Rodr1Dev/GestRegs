export const STUDENT_OPERATIONS = {
  LIST: 'list',
  READ: 'read',
  ADD: 'add',
  UPDATE: 'update',
  DELETE: 'delete',
};

export const initialStudentState = {
  operation: STUDENT_OPERATIONS.LIST,
  listError: '',
};

export function studentReducer(state, action) {
  switch (action.type) {
    case STUDENT_OPERATIONS.LIST:
    case STUDENT_OPERATIONS.READ:
    case STUDENT_OPERATIONS.ADD:
    case STUDENT_OPERATIONS.UPDATE:
    case STUDENT_OPERATIONS.DELETE:
      return { operation: action.type, listError: '' };
    case 'finished':
      return { operation: null, listError: action.listError || '' };
    default:
      return state;
  }
}
