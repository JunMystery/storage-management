export type Role = 'admin' | 'manager' | 'operator' | 'viewer';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in_seconds: number;
  user: User;
}

export interface Location {
  id: string;
  parent_id?: string;
  name: string;
  location_type: string;
  code?: string;
  barcode?: string;
  level_depth: number;
  sort_order: number;
  id_path: string;
  name_path: string;
  capacity_total: number;
  capacity_used: number;
  metadata_json?: string;
  is_active: boolean;
  created_at: string;
}

export type AssetStatus = 'in_stock' | 'deployed' | 'in_repair' | 'reserved' | 'decommissioned';

export interface Asset {
  id: string;
  asset_tag: string;
  serial_number: string;
  barcode?: string;
  manufacturer: string;
  model_name: string;
  device_type: string;
  form_factor_u: number;
  primary_ip?: string;
  primary_mac?: string;
  mgmt_ip?: string;
  mgmt_mac?: string;
  location_id?: string;
  rack_unit_start?: number;
  rack_unit_height: number;
  rack_face: 'front' | 'rear' | 'both';
  specs_json?: string;
  power_watts: number;
  status: AssetStatus;
  condition: string;
  purchase_date?: string;
  purchase_cost?: number;
  warranty_expiry?: string;
  assigned_project?: string;
  assigned_owner?: string;
  notes?: string;
  created_at: string;
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  is_serialized: boolean;
  unit_of_measure: string;
  min_stock_alert: number;
  max_stock_level: number;
  total_on_hand: number;
  total_reserved: number;
  created_at: string;
}

export interface MovementLedgerEntry {
  id: string;
  movement_type: string;
  asset_id?: string;
  item_id?: string;
  source_location_id?: string;
  dest_location_id?: string;
  quantity: number;
  reference_ticket?: string;
  performed_by_user_id: string;
  notes?: string;
  timestamp: string;
  user_name?: string;
  asset_tag?: string;
  item_sku?: string;
  source_name_path?: string;
  dest_name_path?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  meta?: {
    total: number;
    limit: number;
    offset: number;
  };
}
