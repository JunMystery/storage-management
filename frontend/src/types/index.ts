export type Role = 'admin' | 'manager' | 'operator' | 'viewer';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  permissions_json?: string;
  allowed_views?: string[];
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
  children?: Location[];
  created_at: string;
}

export type AssetStatus =
  | 'in_stock'
  | 'available'
  | 'deployed'
  | 'in_repair'
  | 'on_maintenance'
  | 'broken'
  | 'reserved'
  | 'decommissioned'
  | 'disposed';

export interface Asset {
  id: string;
  item_id?: string;
  category_id?: string;
  category_path?: string;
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

export * from './catalog';

export interface Item {
  id: string;
  sku: string;
  name: string;
  category: string;
  category_id?: string;
  category_path?: string;
  description?: string;
  custom_attributes_json?: string;
  is_serialized: boolean;
  unit_of_measure: string;
  package_unit?: string;
  package_size?: number;
  manufacturer?: string;
  model_name?: string;
  device_type?: string;
  form_factor_u?: number;
  power_watts?: number;
  specs_template?: string;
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
  order_id?: string;
  transfer_id?: string;
  invoice_id?: string;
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

export interface Invoice {
  id: string;
  invoice_number: string;
  invoice_type: 'vendor_purchase' | 'customer_sales' | 'service_rma' | 'other';
  entity_name: string;
  total_amount: number;
  tax_amount: number;
  currency: string;
  payment_status: 'unpaid' | 'partially_paid' | 'paid' | 'void';
  issue_date: string;
  due_date?: string;
  paid_date?: string;
  attachment_file_path?: string;
  notes?: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  item_id: string;
  item_name?: string;
  item_sku?: string;
  is_serialized?: boolean;
  serial_numbers?: string[];
  quantity_requested: number;
  quantity_fulfilled: number;
  unit_price: number;
  subtotal: number;
  status: string;
  created_at: string;
}

export interface OrderActivity {
  id: string;
  order_id: string;
  action: string;
  performed_by_user_id: string;
  performed_by_name?: string;
  description: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  order_type: 'inbound_po' | 'outbound_dispatch' | 'rma_return' | 'internal_project';
  status: 'draft' | 'pending_approval' | 'approved' | 'in_progress' | 'completed' | 'cancelled' | 'rejected';
  currency?: 'USD' | 'VND' | string;
  invoice_id?: string;
  assigned_user_id?: string;
  created_by_user_id?: string;
  created_by_name?: string;
  approved_by_user_id?: string;
  approved_by_name?: string;
  target_location_id?: string;
  reference_ticket?: string;
  notes?: string;
  items?: OrderItem[];
  activities?: OrderActivity[];
  created_at: string;
  updated_at: string;
}

export interface BatchTransferItemInput {
  entity_type: 'asset' | 'consumable';
  entity_id: string;
  source_location_id?: string;
  dest_location_id: string;
  quantity: number;
}

export interface BatchTransferRequest {
  items: BatchTransferItemInput[];
  reason?: string;
}

export interface BatchTransferResponse {
  transfer_id: string;
  reference_ticket: string;
  total_items: number;
  asset_count: number;
  consumable_count: number;
  target_locations: string[];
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
  expected_qty: number;
  counted_qty: number;
  discrepancy: number;
  resolution_status: 'pending' | 'matched' | 'discrepancy' | 'resolved';
  adjustment_notes?: string;
}

export interface CycleCount {
  id: string;
  count_number: string;
  target_location_id: string;
  location_name?: string;
  status: 'in_progress' | 'completed' | 'approved' | 'rejected';
  audited_by_user_id: string;
  auditor_name?: string;
  approved_by_user_id?: string;
  started_at: string;
  completed_at?: string;
  notes?: string;
  items?: CycleCountItem[];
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

export interface DeletedRecord {
  id: string;
  entity_type: string;
  entity_id: string;
  deleted_at: string;
}

export interface DeltaSyncResponse {
  server_time: string;
  assets: Asset[];
  locations: Location[];
  items: Item[];
  movements: MovementLedgerEntry[];
  deleted: DeletedRecord[];
  has_more: boolean;
}

