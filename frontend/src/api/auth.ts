import request from './request';

export function register(data: { username: string; email: string; password: string }) {
  return request.post('/auth/register', data);
}

export function login(data: { username: string; password: string }) {
  return request.post('/auth/login', data);
}

export function getProfile() {
  return request.get('/auth/profile');
}
