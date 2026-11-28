import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { initialStudentState, STUDENT_OPERATIONS, studentReducer } from './studentReducer.js';

describe('studentReducer', () => {
  it('tracks each request until it finishes', () => {
    for (const operation of Object.values(STUDENT_OPERATIONS)) {
      const pending = studentReducer(initialStudentState, { type: operation });
      assert.deepEqual(pending, { operation, listError: '' });
      assert.deepEqual(studentReducer(pending, { type: 'finished' }), {
        operation: null,
        listError: '',
      });
    }
  });

  it('retains a failed list request until the next attempt', () => {
    const failed = studentReducer(initialStudentState, {
      type: 'finished',
      listError: 'Backend no disponible',
    });
    assert.deepEqual(failed, { operation: null, listError: 'Backend no disponible' });
    assert.deepEqual(
      studentReducer(failed, { type: STUDENT_OPERATIONS.LIST }),
      initialStudentState
    );
  });

  it('preserves state for unknown actions', () => {
    assert.equal(studentReducer(initialStudentState, { type: 'unknown' }), initialStudentState);
  });
});
