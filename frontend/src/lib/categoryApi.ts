import { request } from './api';
import { Category, CategoryTreeNode, CreateCategoryRequest, UpdateCategoryRequest } from '../types';

export const categoryApi = {
  listTree: () => request<CategoryTreeNode[]>('/api/v1/categories?flat=false'),
  listFlat: () => request<Category[]>('/api/v1/categories?flat=true'),
  getById: (id: string) => request<Category>(`/api/v1/categories/${id}`),
  create: (req: CreateCategoryRequest) =>
    request<Category>('/api/v1/categories', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  update: (id: string, req: UpdateCategoryRequest) =>
    request<Category>(`/api/v1/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(req),
    }),
  delete: (id: string) =>
    request<{ message: string }>(`/api/v1/categories/${id}`, {
      method: 'DELETE',
    }),
};
