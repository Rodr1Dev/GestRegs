import { apiRequest } from './api';

export function getCourses() {
  return apiRequest('/courses');
}

export function createCourse(courseData) {
  return apiRequest('/courses', {
    method: 'POST',
    body: courseData,
  });
}

export function updateCourse(id, courseData) {
  return apiRequest(`/courses/${id}`, {
    method: 'PUT',
    body: courseData,
  });
}

export function deleteCourse(id) {
  return apiRequest(`/courses/${id}`, {
    method: 'DELETE',
  });
}

export function getCourseStudents(courseId) {
  return apiRequest(`/courses/${courseId}/students`);
}

export function enrollStudent(courseId, studentId) {
  return apiRequest(`/courses/${courseId}/enrollments`, {
    method: 'POST',
    body: { studentId },
  });
}

export function unenrollStudent(courseId, studentId) {
  return apiRequest(`/courses/${courseId}/enrollments/${studentId}`, {
    method: 'DELETE',
  });
}
