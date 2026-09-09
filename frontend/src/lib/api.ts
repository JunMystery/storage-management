import { ApiResponse } from '../types';
import { createOrdersApi } from './ordersApi';

export * from './ordersApi';

let inMemoryToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  inMemoryToken = token;
};

export const getAccessToken = () => inMemoryToken;

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.headers) {
    Object.assign(headers, options.headers);
  }

  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errorMsg = `HTTP Error: ${res.status}`;
    try {
      const errJson = await res.json();
      if (errJson && errJson.error) {
        errorMsg = typeof errJson.error === 'string' ? errJson.error : errJson.error.message || errorMsg;
      }
    } catch {
      // Non-JSON error body fallback
    }
    throw new Error(errorMsg);
  }

  const json: ApiResponse<T> = await res.json();
  if (json.data !== undefined) {
    return json.data;
  }
  return json as unknown as T;
}

const ordersApi = createOrdersApi(request);

export const api = {
  ...ordersApi,

  // Cycle Counts & Audits
  listAudits: (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<import('../types').CycleCount[]>(`/api/v1/audits${qs}`);
  },
  getAudit: (id: string) => request<import('../types').CycleCount>(`/api/v1/audits/${id}`),
  startAudit: (input: { target_location_id?: string; scope_type?: string; scope_category_id?: string; is_blind?: boolean; notes?: string; assigned_user_ids?: string[] }) =>
    request<import('../types').CycleCount>('/api/v1/audits', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  assignAuditUsers: (auditId: string, userIds: string[]) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/assignees`, {
      method: 'PUT',
      body: JSON.stringify({ user_ids: userIds }),
    }),
  deleteAudit: (id: string) =>

    request<{ message: string }>(`/api/v1/audits/${id}`, { method: 'DELETE' }),
  recordAuditScan: (auditId: string, barcode: string, locationId?: string, notes?: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/scan`, {
      method: 'POST',
      body: JSON.stringify({ barcode, location_id: locationId, notes: notes || '' }),
    }),
  updateAuditItem: (auditId: string, itemId: string, countedQty: number, notes?: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ counted_qty: countedQty, notes: notes || '' }),
    }),
  deleteAuditItem: (auditId: string, itemId: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/items/${itemId}`, {
      method: 'DELETE',
    }),
  startReconcileAudit: (auditId: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/start-reconcile`, {
      method: 'POST',
    }),
  reopenAudit: (auditId: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/reopen`, {
      method: 'POST',
    }),
  completeAudit: (auditId: string, notes?: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ notes: notes || '' }),
    }),
  reconcileAudit: (auditId: string, notes?: string) =>
    request<import('../types').CycleCount>(`/api/v1/audits/${auditId}/complete`, {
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
  getVendors: (search?: string, activeOnly?: boolean) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (activeOnly !== undefined) params.append('active_only', String(activeOnly));
    const qs = params.toString();
    return request<import('../types').Vendor[]>(`/api/v1/vendors${qs ? '?' + qs : ''}`);
  },
  getVendorById: (id: string) => request<import('../types').Vendor>(`/api/v1/vendors/${id}`),
  getVendorByCode: (code: string) => request<import('../types').Vendor>(`/api/v1/vendors/code/${code}`),
  createVendor: (payload: import('../types').CreateVendorPayload) =>
    request<import('../types').Vendor>('/api/v1/vendors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateVendor: (id: string, payload: import('../types').UpdateVendorPayload) =>
    request<import('../types').Vendor>(`/api/v1/vendors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteVendor: (id: string) =>
    request<{ message: string }>(`/api/v1/vendors/${id}`, { method: 'DELETE' }),
};

export const getVendors = (params?: { search?: string; active?: boolean }) => {
  const q = new URLSearchParams();
  if (params?.search) q.append('search', params.search);
  if (params?.active !== undefined) q.append('active_only', String(params.active));
  const qs = q.toString();
  return request<import('../types').Vendor[]>(`/api/v1/vendors${qs ? '?' + qs : ''}`);
};

export const getVendorById = (id: string) => request<import('../types').Vendor>(`/api/v1/vendors/${id}`);
export const getVendorByCode = (code: string) => request<import('../types').Vendor>(`/api/v1/vendors/code/${code}`);
export const createVendor = (payload: import('../types').CreateVendorPayload) =>
  request<import('../types').Vendor>('/api/v1/vendors', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
export const updateVendor = (id: string, payload: import('../types').UpdateVendorPayload) =>
  request<import('../types').Vendor>(`/api/v1/vendors/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
export const deleteVendor = (id: string) =>
  request<{ message: string }>(`/api/v1/vendors/${id}`, { method: 'DELETE' });

