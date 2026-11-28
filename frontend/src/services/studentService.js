import { apiRequest } from './api';

export function getStudents(search = '', { signal } = {}) {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return apiRequest(`/students${query}`, { signal });
}

export function getStudentById(id) {
  return apiRequest(`/students/${id}`);
}

export function createStudent(studentData) {
  return apiRequest('/students', {
    method: 'POST',
    body: studentData,
  });
}

export function updateStudent(id, studentData) {
  return apiRequest(`/students/${id}`, {
    method: 'PUT',
    body: studentData,
  });
}

export function deleteStudent(id) {
  return apiRequest(`/students/${id}`, {
    method: 'DELETE',
  });
}
