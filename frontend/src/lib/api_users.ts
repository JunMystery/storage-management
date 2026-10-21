import { request } from './api';
import { User, PermissionGroup, UpdatePermissionsPayload, UserSessionInfo } from '../types';
import { EmployeeProfile } from '../types/employee';

export const getPermissionsCatalog = () =>
  request<PermissionGroup[]>('/api/v1/users/permissions-catalog');

export const updateUserPermissions = (userId: string, payload: UpdatePermissionsPayload) =>
  request<User>(`/api/v1/users/${userId}/permissions`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const listUserSessions = (userId: string) =>
  request<UserSessionInfo[]>(`/api/v1/users/${userId}/sessions`);

export const revokeUserSession = (userId: string, sessionId: string) =>
  request<{ message: string }>(`/api/v1/users/${userId}/sessions/${sessionId}`, {
    method: 'DELETE',
  });

export const getUserProfile = (userId: string) =>
  request<EmployeeProfile>(`/api/v1/users/${userId}/profile`);
