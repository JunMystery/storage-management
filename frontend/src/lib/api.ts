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
    if (res.status === 401 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }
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

const ordersApi = createOrdersApi(request, getAccessToken);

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
  mountAsset: (id: string, req: { rack_location_id: string; rack_unit_start: number; rack_face?: string; is_full_depth?: boolean }) =>
    request<import('../types').Asset>(`/api/v1/assets/${id}/mount`, {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  shiftAssetInRack: (id: string, req: { rack_unit_start: number; rack_unit_height?: number; rack_face?: string; is_full_depth?: boolean }) =>
    request<import('../types').Asset>(`/api/v1/assets/${id}/shift`, {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  reserveRackSlot: (payload: import('../types').ReserveRackSlotPayload) =>
    request<import('../types').Asset>('/api/v1/assets/reserve', {
      method: 'POST',
      body: JSON.stringify(payload),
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
  getVendors: (searchOrParams?: string | { search?: string; active?: boolean }, activeOnly?: boolean) => {
    const search = typeof searchOrParams === 'string' ? searchOrParams : searchOrParams?.search;
    const active = typeof searchOrParams === 'object' && searchOrParams !== null ? searchOrParams.active : activeOnly;
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (active !== undefined) params.append('active_only', String(active));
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
  getUsers: () => request<import('../types').User[]>('/api/v1/users'),
  getDepartments: () => request<import('../types').Department[]>('/api/v1/departments'),
  getDepartment: (id: string) => request<import('../types').Department>(`/api/v1/departments/${id}`),
  createDepartment: (data: import('../types').CreateDepartmentRequest) =>
    request<import('../types').Department>('/api/v1/departments', { method: 'POST', body: JSON.stringify(data) }),
  updateDepartment: (id: string, data: import('../types').UpdateDepartmentRequest) =>
    request<import('../types').Department>(`/api/v1/departments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDepartment: (id: string) =>
    request<{ message: string }>(`/api/v1/departments/${id}`, { method: 'DELETE' }),
  getDepartmentMembers: (id: string) =>
    request<import('../types').UserDepartment[]>(`/api/v1/departments/${id}/members`),
  assignDepartmentMember: (id: string, data: import('../types').AssignMemberRequest) =>
    request<{ message: string }>(`/api/v1/departments/${id}/members`, { method: 'POST', body: JSON.stringify(data) }),
  removeDepartmentMember: (id: string, userId: string) =>
    request<{ message: string }>(`/api/v1/departments/${id}/members/${userId}`, { method: 'DELETE' }),
  getMyDepartments: () => request<import('../types').UserDepartment[]>('/api/v1/departments/my'),
  getPendingDeptTransfers: (deptId?: string) =>
    request<import('../types').Transfer[]>(`/api/v1/transfers/dept/pending${deptId ? `?dept_id=${deptId}` : ''}`),
  acceptDeptTransfer: (id: string) =>
    request<{ message: string }>(`/api/v1/transfers/dept/${id}/accept`, { method: 'POST' }),
  rejectDeptTransfer: (id: string, reason?: string) =>
    request<{ message: string }>(`/api/v1/transfers/dept/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),
  getItemSerials: (itemId: string, locationId?: string) =>
    request<import('../types').Asset[]>(`/api/v1/items/${itemId}/serials${locationId ? `?location_id=${locationId}` : ''}`),
};

