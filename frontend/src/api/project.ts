import request from './request';
import type { Project } from '@/types';

export function getProjects() {
  return request.get<Project[]>('/projects');
}

export function getProject(id: string) {
  return request.get<Project>(`/projects/${id}`);
}

export function createProject(data: { name: string; description?: string }) {
  return request.post<Project>('/projects', data);
}

export function updateProject(id: string, data: { name?: string; description?: string }) {
  return request.put<Project>(`/projects/${id}`, data);
}

export function deleteProject(id: string) {
  return request.delete(`/projects/${id}`);
}
