export type DepartmentRole = 'manager' | 'operator' | 'viewer';

export interface Department {
  id: string;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserDepartment {
  id: string;
  user_id: string;
  department_id: string;
  role: DepartmentRole;
  is_primary: boolean;
  created_at: string;
  department_code?: string;
  department_name?: string;
  user_name?: string;
  user_username?: string;
}

export interface CreateDepartmentRequest {
  code: string;
  name: string;
  description?: string;
}

export interface UpdateDepartmentRequest {
  code?: string;
  name?: string;
  description?: string;
  is_active?: boolean;
}

export interface AssignMemberRequest {
  user_id: string;
  role: DepartmentRole;
  is_primary?: boolean;
}

export interface TransferItem {
  id: string;
  transfer_id: string;
  entity_type: 'asset' | 'consumable';
  asset_id?: string;
  item_id?: string;
  source_location_id?: string;
  dest_location_id: string;
  quantity: number;
  created_at: string;
  identifier?: string;
  name?: string;
  source_location_name?: string;
  dest_location_name?: string;
}

export interface Transfer {
  id: string;
  transfer_number: string;
  source_location_id?: string;
  dest_location_id?: string;
  source_department_id?: string;
  dest_department_id?: string;
  transfer_type?: string;
  status: string;
  requested_by_user_id: string;
  transferred_by_user_id?: string;
  approved_by_user_id?: string;
  reason?: string;
  items?: TransferItem[];
  created_at: string;
  completed_at?: string;
}
