import { apiRequest } from './api';

export function getTeachers(search = '') {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return apiRequest(`/teachers${query}`);
}

export function createTeacher(teacherData) {
  return apiRequest('/teachers', {
    method: 'POST',
    body: teacherData,
  });
}

export function updateTeacher(id, teacherData) {
  return apiRequest(`/teachers/${id}`, {
    method: 'PUT',
    body: teacherData,
  });
}

export function deleteTeacher(id) {
  return apiRequest(`/teachers/${id}`, {
    method: 'DELETE',
  });
}
