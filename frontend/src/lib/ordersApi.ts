import { Order, Invoice, OrderItem, OrderActivity } from '../types';

export interface BatchReceiveAssetsRequest {
  order_id: string;
  order_item_id?: string;
  item_sku?: string;
  target_location_id: string;
  serial_numbers: string[];
  asset_tag_prefix?: string;
  manufacturer?: string;
  model_name?: string;
  device_type?: string;
  form_factor_u?: number;
  power_watts?: number;
  purchase_cost?: number;
  warranty_expiry?: string;
  notes?: string;
}

export interface BatchReceiveAssetsResponse {
  created_assets_count: number;
  asset_ids: string[];
  asset_tags: string[];
  order_id: string;
  order_status: string;
}

export interface GenerateAdHocPORequest {
  item_sku?: string;
  item_name?: string;
  quantity: number;
  unit_price?: number;
  vendor_name?: string;
  location_id?: string;
  notes?: string;
}

export interface StagedLineIntakeInput {
  order_item_id: string;
  item_sku?: string;
  quantity: number;
  target_location_id: string;
  serial_numbers?: string[];
  asset_tag_prefix?: string;
  notes?: string;
}

export interface BatchPOIntakeRequest {
  order_id: string;
  notes?: string;
  lines: StagedLineIntakeInput[];
}

export interface BatchPOIntakeResponse {
  order_id: string;
  order_status: string;
  received_items_count: number;
  created_assets_count: number;
  asset_ids?: string[];
  message: string;
}

export interface ValidateSerialsRequest {
  item_id: string;
  serial_numbers: string[];
}

export interface ValidateSerialsResponse {
  valid: boolean;
  duplicate_in_batch: string[];
  duplicate_in_db: string[];
  error_message?: string;
}

export const createOrdersApi = (
  request: <T>(endpoint: string, options?: RequestInit) => Promise<T>,
  getToken?: () => string | null
) => ({
  validateSerials: (data: ValidateSerialsRequest) =>
    request<ValidateSerialsResponse>('/api/v1/orders/validate-serials', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  batchIntakePO: (orderId: string, data: BatchPOIntakeRequest): Promise<BatchPOIntakeResponse> =>
    request<BatchPOIntakeResponse>(`/api/v1/orders/${orderId}/intake-staging`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listOrders: (type?: string, status?: string, department_id?: string) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (status) params.append('status', status);
    if (department_id) params.append('department_id', department_id);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<Order[]>(`/api/v1/orders${qs}`);
  },
  getOrder: (id: string) => request<Order>(`/api/v1/orders/${id}`),
  createOrder: (order: Partial<Order>) =>
    request<Order>('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    }),
  updateOrder: (id: string, order: Partial<Order>) =>
    request<Order>(`/api/v1/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(order),
    }),
  addOrderItem: (orderId: string, item: Partial<OrderItem>) =>
    request<Order>(`/api/v1/orders/${orderId}/items`, {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  generateAdHocPO: (req: GenerateAdHocPORequest) =>
    request<Order>('/api/v1/orders/generate-adhoc-po', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  receiveAssets: (req: BatchReceiveAssetsRequest) =>
    request<BatchReceiveAssetsResponse>('/api/v1/orders/receive-assets', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  approveOrder: (id: string) =>
    request<Order>(`/api/v1/orders/${id}/approve`, {
      method: 'POST',
    }),
  deleteOrder: (id: string) =>
    request<{ message: string }>(`/api/v1/orders/${id}`, {
      method: 'DELETE',
    }),
  submitOrderForApproval: (id: string) =>
    request<Order>(`/api/v1/orders/${id}/submit-approval`, {
      method: 'POST',
    }),
  rejectOrder: (id: string, reason?: string) =>
    request<Order>(`/api/v1/orders/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  confirmOrderDelivery: (id: string) =>
    request<Order>(`/api/v1/orders/${id}/confirm-delivery`, {
      method: 'POST',
    }),
  cancelOrder: (id: string, reason?: string) =>
    request<Order>(`/api/v1/orders/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  getOrderActivities: (id: string) =>
    request<OrderActivity[]>(`/api/v1/orders/${id}/activities`),
  receiveOrderItem: (
    orderId: string,
    orderItemId: string,
    quantity: number,
    targetLocationId: string,
    assetsData?: Array<{ asset_tag?: string; serial_number: string; barcode?: string }>
  ) =>
    request<Order>(`/api/v1/orders/${orderId}/receive`, {
      method: 'POST',
      body: JSON.stringify({
        order_item_id: orderItemId,
        quantity,
        target_location_id: targetLocationId,
        assets_data: assetsData,
      }),
    }),
  listInvoices: () => request<Invoice[]>('/api/v1/invoices'),
  createInvoice: (inv: Partial<Invoice>) =>
    request<Invoice>('/api/v1/invoices', {
      method: 'POST',
      body: JSON.stringify(inv),
    }),
  getOrderInvoices: (orderId: string) => request<Invoice[]>(`/api/v1/orders/${orderId}/invoices`),
  attachOrderInvoice: (orderId: string, formData: FormData) =>
    request<Invoice>(`/api/v1/orders/${orderId}/invoices`, {
      method: 'POST',
      body: formData,
    }),
  linkOrderInvoice: (orderId: string, invoiceId: string, notes?: string) =>
    request<{ message: string }>(`/api/v1/orders/${orderId}/invoices/${invoiceId}/link`, {
      method: 'POST',
      body: JSON.stringify({ notes: notes || '' }),
    }),
  unlinkOrderInvoice: (orderId: string, invoiceId: string) =>
    request<{ message: string }>(`/api/v1/orders/${orderId}/invoices/${invoiceId}`, {
      method: 'DELETE',
    }),
  getInvoiceFileUrl: (invoiceId: string, token?: string) => {
    const resolvedToken = token !== undefined ? token : getToken?.();
    const base = `/api/v1/invoices/${invoiceId}/file`;
    return resolvedToken ? `${base}?token=${encodeURIComponent(resolvedToken)}` : base;
  },
});
