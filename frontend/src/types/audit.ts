import { Role } from './index';

export type CycleCountStatus =
  | 'draft'
  | 'in_progress'
  | 'reconciling'
  | 'completed'
  | 'cancelled'
  | 'approved'
  | 'rejected';

export type CycleCountItemStatus =
  | 'pending'
  | 'matched'
  | 'discrepancy'
  | 'resolved'
  | 'misplaced';

export type AuditScopeType = 'all' | 'category' | 'zone' | 'custom';

export interface AuditAssignee {
  id: string;
  cycle_count_id: string;
  user_id: string;
  username: string;
  full_name: string;
  role: Role;
  assigned_at: string;
}

export interface AssignAuditUsersPayload {
  user_ids: string[];
}

export interface CycleCountItem {
  id: string;
  cycle_count_id: string;
  asset_id?: string;
  asset_tag?: string;
  asset_model?: string;
  item_id?: string;
  item_name?: string;
  item_sku?: string;
  scanned_location_id?: string;
  scanned_location_name?: string;
  expected_location_id?: string;
  expected_location_name?: string;
  is_misplaced?: boolean;
  expected_qty: number;
  counted_qty: number;
  discrepancy: number;
  resolution_status: CycleCountItemStatus;
  adjustment_notes?: string;
}

export interface CycleCount {
  id: string;
  count_number: string;
  target_location_id?: string;
  location_name?: string;
  scope_type: AuditScopeType;
  scope_category_id?: string;
  category_name?: string;
  is_blind: boolean;
  status: CycleCountStatus;
  audited_by_user_id: string;
  auditor_name?: string;
  approved_by_user_id?: string;
  started_at: string;
  completed_at?: string;
  notes?: string;
  items?: CycleCountItem[];
  assignees?: AuditAssignee[];
}
