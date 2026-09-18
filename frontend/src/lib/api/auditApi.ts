import { CycleCount } from '../../types';

type RequestFn = <T>(endpoint: string, options?: RequestInit) => Promise<T>;

export const createAuditApi = (request: RequestFn) => ({
  listAudits: (status?: string) => {
    const qs = status ? `?status=${status}` : '';
    return request<CycleCount[]>(`/api/v1/audits${qs}`);
  },
  getAudit: (id: string) => request<CycleCount>(`/api/v1/audits/${id}`),
  startAudit: (input: {
    target_location_id?: string;
    scope_type?: string;
    scope_category_id?: string;
    is_blind?: boolean;
    notes?: string;
    assigned_user_ids?: string[];
  }) =>
    request<CycleCount>('/api/v1/audits', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  assignAuditUsers: (auditId: string, userIds: string[]) =>
    request<CycleCount>(`/api/v1/audits/${auditId}/assignees`, {
      method: 'PUT',
      body: JSON.stringify({ user_ids: userIds }),
    }),
  deleteAudit: (id: string) =>
    request<{ message: string }>(`/api/v1/audits/${id}`, { method: 'DELETE' }),
  recordAuditScan: (auditId: string, barcode: string, locationId?: string, notes?: string) =>
    request<CycleCount>(`/api/v1/audits/${auditId}/scan`, {
      method: 'POST',
      body: JSON.stringify({ barcode, location_id: locationId, notes: notes || '' }),
    }),
  updateAuditItem: (auditId: string, itemId: string, countedQty: number, notes?: string) =>
    request<CycleCount>(`/api/v1/audits/${auditId}/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ counted_qty: countedQty, notes: notes || '' }),
    }),
  deleteAuditItem: (auditId: string, itemId: string) =>
    request<CycleCount>(`/api/v1/audits/${auditId}/items/${itemId}`, {
      method: 'DELETE',
    }),
  startReconcileAudit: (auditId: string) =>
    request<CycleCount>(`/api/v1/audits/${auditId}/start-reconcile`, {
      method: 'POST',
    }),
  reopenAudit: (auditId: string) =>
    request<CycleCount>(`/api/v1/audits/${auditId}/reopen`, {
      method: 'POST',
    }),
  completeAudit: (auditId: string, notes?: string) =>
    request<CycleCount>(`/api/v1/audits/${auditId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ notes: notes || '' }),
    }),
});
