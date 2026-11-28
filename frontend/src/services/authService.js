import { apiRequest } from './api';

export function fetchCsrfToken() {
  return apiRequest('/auth/csrf');
}

export function loginRequest(credentials) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

export function getCurrentUser() {
  return apiRequest('/auth/me');
}

export function logoutRequest() {
  return apiRequest('/auth/logout', {
    method: 'POST',
  });
}
