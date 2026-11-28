import { apiRequest } from './api';

export function getGrades(courseId = null) {
  const query =
    courseId !== null && courseId !== undefined && courseId !== ''
      ? `?courseId=${encodeURIComponent(courseId)}`
      : '';
  return apiRequest(`/grades${query}`);
}

export function recordGrade(gradeData) {
  return apiRequest('/grades', {
    method: 'POST',
    body: gradeData,
  });
}
