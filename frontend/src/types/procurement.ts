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
  file_name?: string;
  file_size?: number;
  file_type?: string;
  vendor_id?: string;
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
  department_id?: string;
  assigned_user_id?: string;
  created_by_user_id?: string;
  created_by_name?: string;
  approved_by_user_id?: string;
  approved_by_name?: string;
  target_location_id?: string;
  reference_ticket?: string;
  vendor_po_number?: string;
  notes?: string;
  items?: OrderItem[];
  invoices?: Invoice[];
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
  serial_numbers?: string[];
}

export interface BatchTransferRequest {
  items: BatchTransferItemInput[];
  source_department_id?: string;
  dest_department_id?: string;
  transfer_type?: 'intra_department' | 'cross_department';
  reason?: string;
  performed_by?: string;
}

export interface BatchTransferResponse {
  transfer_id: string;
  reference_ticket: string;
  total_items: number;
  asset_count: number;
  consumable_count: number;
  target_locations: string[];
  performed_by?: string;
  requires_dispatch_note?: boolean;
  print_url?: string;
  xml_url?: string;
}
