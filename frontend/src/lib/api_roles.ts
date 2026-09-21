import { request } from './api';
import { RoleEntity } from '../types';

export interface CreateRolePayload {
  name: string;
  label: string;
  description?: string;
  permissions?: string[];
  allowed_views?: string[];
}

export interface UpdateRolePayload {
  label?: string;
  description?: string;
  permissions?: string[];
  allowed_views?: string[];
  sync_users?: boolean;
}

export const getRoles = (): Promise<RoleEntity[]> =>
  request<RoleEntity[]>('/api/v1/roles');

export const getRole = (id: string): Promise<RoleEntity> =>
  request<RoleEntity>(`/api/v1/roles/${id}`);

export const createRole = (payload: CreateRolePayload): Promise<RoleEntity> =>
  request<RoleEntity>('/api/v1/roles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateRole = (id: string, payload: UpdateRolePayload): Promise<RoleEntity> =>
  request<RoleEntity>(`/api/v1/roles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteRole = (id: string): Promise<{ message: string }> =>
  request<{ message: string }>(`/api/v1/roles/${id}`, {
    method: 'DELETE',
  });
