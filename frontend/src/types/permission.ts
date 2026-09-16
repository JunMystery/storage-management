export interface PermissionItem {
  id: string;
  label: string;
  description: string;
  is_dangerous?: boolean;
}

export interface PermissionGroup {
  domain: string;
  label: string;
  description: string;
  permissions: PermissionItem[];
}

export interface RolePreset {
  id: string;
  label: string;
  description: string;
  role: string;
  permissions: string[];
  views: string[];
}

export interface UserSessionInfo {
  id: string;
  user_id: string;
  user_agent: string;
  ip_address: string;
  expires_at: string;
  revoked_at?: string;
  created_at: string;
}

export interface UpdatePermissionsPayload {
  permissions: string[];
  allowed_views: string[];
}
