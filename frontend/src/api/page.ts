import request from './request';
import type { Page, PageSchema } from '@/types';

export function getPages(projectId: string) {
  return request.get<Page[]>(`/projects/${projectId}/pages`);
}

export function getPage(id: string) {
  return request.get<Page>(`/runtime/pages/${id}`);
}

export function getPageFull(projectId: string, id: string) {
  return request.get<Page>(`/projects/${projectId}/pages/${id}`);
}

export function createPage(projectId: string, data: { name: string }) {
  return request.post<Page>(`/projects/${projectId}/pages`, data);
}

export function updatePage(projectId: string, id: string, data: { name?: string }) {
  return request.put<Page>(`/projects/${projectId}/pages/${id}`, data);
}

export function updatePageSchema(projectId: string, id: string, schema: PageSchema) {
  return request.put<Page>(`/projects/${projectId}/pages/${id}/schema`, schema);
}

export function publishPage(projectId: string, id: string) {
  return request.post<Page>(`/projects/${projectId}/pages/${id}/publish`);
}

export function deletePage(projectId: string, id: string) {
  return request.delete(`/projects/${projectId}/pages/${id}`);
}
