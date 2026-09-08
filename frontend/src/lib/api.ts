import { ApiResponse } from '../types';

let inMemoryToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  inMemoryToken = token;
};

export const getAccessToken = () => inMemoryToken;

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
    credentials: 'include', // for __Host-RefreshToken cookie
  });

  const resData: ApiResponse<T> = await response.json().catch(() => ({
    success: false,
    error: { code: 'PARSE_ERROR', message: 'Failed to parse JSON response' },
  }));

  if (!response.ok || !resData.success) {
    if (response.status === 401 && !endpoint.startsWith('/api/v1/auth/')) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }
    const errorMsg = resData.error?.message || `HTTP ${response.status} Error`;
    throw new Error(errorMsg);
  }

  return resData.data as T;
}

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

export const api = {
  // Orders & Invoicing
  batchIntakePO: (orderId: string, data: BatchPOIntakeRequest): Promise<BatchPOIntakeResponse> =>
    request<BatchPOIntakeResponse>(`/api/v1/orders/${orderId}/intake-staging`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listOrders: (type?: string, status?: string) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (status) params.append('status', status);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<import('../types').Order[]>(`/api/v1/orders${qs}`);
  },
  getOrder: (id: string) => request<import('../types').Order>(`/api/v1/orders/${id}`),
  createOrder: (order: Partial<import('../types').Order>) =>
    request<import('../types').Order>('/api/v1/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    }),
  generateAdHocPO: (req: GenerateAdHocPORequest) =>
    request<import('../types').Order>('/api/v1/orders/generate-adhoc-po', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  receiveAssets: (req: BatchReceiveAssetsRequest) =>
    request<BatchReceiveAssetsResponse>('/api/v1/orders/receive-assets', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  approveOrder: (id: string) =>
    request<{ message: string }>(`/api/v1/orders/${id}/approve`, {
      method: 'POST',
    }),
  receiveOrderItem: (
    orderId: string,
    orderItemId: string,
    quantity: number,
    targetLocationId: string,
    assetsData?: Array<{ asset_tag?: string; serial_number: string; barcode?: string }>
  ) =>
    request<import('../types').Order>(`/api/v1/orders/${orderId}/receive`, {
      method: 'POST',
      body: JSON.stringify({
        order_item_id: orderItemId,
        quantity,
        target_location_id: targetLocationId,
        assets_data: assetsData,
      }),
    }),
  listInvoices: () => request<import('../types').Invoice[]>('/api/v1/invoices'),
  createInvoice: (inv: Partial<import('../types').Invoice>) =>
    request<import('../types').Invoice>('/api/v1/invoices', {
      method: 'POST',
      body: JSON.stringify(inv),
    }),

  // Cycle Counts & Audits
  listAudits: (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<import('../types').CycleCount[]>(`/api/v1/audits${qs}`);
  },
  getAudit: (id: string) => request<import('../types').CycleCount>(`/api/v1/audits/${id}`),
  startAudit: (targetLocationId: string, notes?: string) =>
    request<import('../types').CycleCount>('/api/v1/audits', {
      method: 'POST',
      body: JSON.stringify({ target_location_id: targetLocationId, notes: notes || '' }),
    }),
  recordAuditScan: (auditId: string, barcode: string, notes?: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/scan`, {
      method: 'POST',
      body: JSON.stringify({ barcode, notes: notes || '' }),
    }),
  reconcileAudit: (auditId: string, notes?: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/reconcile`, {
      method: 'POST',
      body: JSON.stringify({ notes: notes || '' }),
    }),

  // Locations & Topology
  listLocations: () => request<import('../types').Location[]>('/api/v1/locations'),
  createLocation: (loc: Partial<import('../types').Location>) =>
    request<import('../types').Location>('/api/v1/locations', {
      method: 'POST',
      body: JSON.stringify(loc),
    }),
  updateLocation: (id: string, loc: Partial<import('../types').Location>) =>
    request<import('../types').Location>(`/api/v1/locations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(loc),
    }),
  deleteLocation: (id: string) =>
    request<{ message: string }>(`/api/v1/locations/${id}`, {
      method: 'DELETE',
    }),

  // Hardware Assets
  listAssets: () => request<import('../types').Asset[]>('/api/v1/assets'),
  createAsset: (asset: Partial<import('../types').Asset>) =>
    request<import('../types').Asset>('/api/v1/assets', {
      method: 'POST',
      body: JSON.stringify(asset),
    }),
  updateAsset: (id: string, asset: Partial<import('../types').Asset>) =>
    request<import('../types').Asset>(`/api/v1/assets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(asset),
    }),
  deleteAsset: (id: string) =>
    request<{ message: string }>(`/api/v1/assets/${id}`, {
      method: 'DELETE',
    }),
  relocateAsset: (id: string, req: { location_id?: string; dest_location_id?: string; reason?: string }) =>
    request<import('../types').Asset>(`/api/v1/assets/${id}/relocate`, {
      method: 'POST',
      body: JSON.stringify({
        dest_location_id: req.dest_location_id || req.location_id,
        reason: req.reason,
      }),
    }),
  mountAsset: (id: string, req: { rack_location_id: string; rack_unit_start: number; rack_face?: string }) =>
    request<import('../types').Asset>(`/api/v1/assets/${id}/mount`, {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  shiftAssetInRack: (id: string, req: { rack_unit_start: number; rack_unit_height?: number; rack_face?: string }) =>
    request<import('../types').Asset>(`/api/v1/assets/${id}/shift`, {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  bulkCreateAssets: (items: Array<Partial<import('../types').Asset>>) =>
    request<import('../types').Asset[]>('/api/v1/assets/bulk', {
      method: 'POST',
      body: JSON.stringify(items),
    }),

  // Consumables & Parts
  listItems: (categoryId?: string, includeSubcategories?: boolean) => {
    const params = new URLSearchParams();
    if (categoryId) params.append('category_id', categoryId);
    if (includeSubcategories !== undefined) params.append('include_subcategories', String(includeSubcategories));
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<import('../types').Item[]>(`/api/v1/items${qs}`);
  },
  createItem: (item: Partial<import('../types').Item>) =>
    request<import('../types').Item>('/api/v1/items', {
      method: 'POST',
      body: JSON.stringify(item),
    }),
  updateItem: (id: string, item: Partial<import('../types').Item>) =>
    request<import('../types').Item>(`/api/v1/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item),
    }),
  bulkCreateItems: (items: Array<Partial<import('../types').Item>>) =>
    request<import('../types').Item[]>('/api/v1/items/bulk', {
      method: 'POST',
      body: JSON.stringify(items),
    }),
  adjustItemStock: (id: string, locationId: string, deltaQty: number, reason: string) =>
    request<{ message: string }>(`/api/v1/items/${id}/adjust`, {
      method: 'POST',
      body: JSON.stringify({ location_id: locationId, delta_qty: deltaQty, reason }),
    }),
  issueItemStock: (id: string, locationId: string, quantity: number, reason: string, referenceTicket?: string, assetTag?: string) =>
    request<{ message: string }>(`/api/v1/items/${id}/issue`, {
      method: 'POST',
      body: JSON.stringify({
        location_id: locationId,
        quantity,
        reason,
        reference_ticket: referenceTicket || '',
        asset_tag: assetTag || '',
      }),
    }),
  intakeItemStock: (id: string, locationId: string, quantity: number, reason: string, poNumber?: string) =>
    request<{ message: string }>(`/api/v1/items/${id}/intake`, {
      method: 'POST',
      body: JSON.stringify({
        location_id: locationId,
        quantity,
        reason,
        po_number: poNumber || '',
      }),
    }),
  getDeltaSync: (since?: string, entities?: string[], limit?: number) => {
    const params = new URLSearchParams();
    if (since) params.append('since', since);
    if (entities && entities.length > 0) params.append('entities', entities.join(','));
    if (limit) params.append('limit', String(limit));
    const qs = params.toString();
    return request<import('../types').DeltaSyncResponse>(`/api/v1/sync/delta${qs ? '?' + qs : ''}`);
  },
  batchTransfer: (req: import('../types').BatchTransferRequest) =>
    request<import('../types').BatchTransferResponse>('/api/v1/transfers/batch', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  pullSync: (req: { since?: string; entities?: string[]; limit?: number }) =>
    request<import('../types').DeltaSyncResponse>('/api/v1/sync/pull', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
};

