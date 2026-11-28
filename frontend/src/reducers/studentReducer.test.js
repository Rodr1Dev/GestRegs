import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { initialStudentState, STUDENT_ACTIONS, studentReducer } from './studentReducer.js';

describe('studentReducer', () => {
  it('sets loading on FETCH_START and populates items on FETCH_SUCCESS', () => {
    const loadingState = studentReducer(initialStudentState, {
      type: STUDENT_ACTIONS.FETCH_START,
    });
    assert.equal(loadingState.loading, true);
    assert.equal(loadingState.error, '');

    const loadedState = studentReducer(loadingState, {
      type: STUDENT_ACTIONS.FETCH_SUCCESS,
      payload: [{ id: 1, fullName: 'Ana Torres' }],
    });
    assert.equal(loadedState.loading, false);
    assert.equal(loadedState.items.length, 1);
  });

  it('adds, updates and deletes a student cleanly', () => {
    const base = {
      items: [{ id: 1, fullName: 'Ana Torres', career: 'Sistemas' }],
      loading: false,
      error: '',
    };

    const afterAdd = studentReducer(base, {
      type: STUDENT_ACTIONS.ADD_STUDENT,
      payload: { id: 2, fullName: 'Luis Vega', career: 'Industrial' },
    });
    assert.equal(afterAdd.items.length, 2);
    assert.equal(afterAdd.items[0].id, 2);

    const afterUpdate = studentReducer(afterAdd, {
      type: STUDENT_ACTIONS.UPDATE_STUDENT,
      payload: { id: 2, fullName: 'Luis Vega', career: 'Software' },
    });
    assert.equal(afterUpdate.items[0].career, 'Software');

    const afterDelete = studentReducer(afterUpdate, {
      type: STUDENT_ACTIONS.DELETE_STUDENT,
      payload: 1,
    });
    assert.equal(afterDelete.items.length, 1);
    assert.equal(afterDelete.items[0].id, 2);
  });

  it('keeps error state distinct from empty list on FETCH_ERROR', () => {
    const errorState = studentReducer(initialStudentState, {
      type: STUDENT_ACTIONS.FETCH_ERROR,
      payload: 'Backend no disponible',
    });
    assert.equal(errorState.loading, false);
    assert.equal(errorState.error, 'Backend no disponible');
    assert.deepEqual(errorState.items, []);
  });
});
