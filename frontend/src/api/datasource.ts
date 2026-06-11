import request from './request';
import type { DataSource } from '@/types';

export function getDataSources(projectId: string) {
  return request.get<DataSource[]>(`/projects/${projectId}/datasources`);
}

export function createDataSource(projectId: string, data: { name: string; type: string; config: any }) {
  return request.post<DataSource>(`/projects/${projectId}/datasources`, data);
}

export function updateDataSource(projectId: string, id: string, data: { name?: string; config?: any }) {
  return request.put<DataSource>(`/projects/${projectId}/datasources/${id}`, data);
}

export function deleteDataSource(projectId: string, id: string) {
  return request.delete(`/projects/${projectId}/datasources/${id}`);
}

export function testDataSource(projectId: string, id: string) {
  return request.post(`/projects/${projectId}/datasources/${id}/test`);
}
