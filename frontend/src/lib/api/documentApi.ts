import { BatchTransferRequest, BatchTransferResponse, Transfer, Asset } from '../../types';

type RequestFn = <T>(endpoint: string, options?: RequestInit) => Promise<T>;

export const createDocumentApi = (request: RequestFn) => ({
  batchTransfer: (req: BatchTransferRequest) =>
    request<BatchTransferResponse>('/api/v1/transfers/batch', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  getPendingDeptTransfers: (deptId?: string) =>
    request<Transfer[]>(`/api/v1/transfers/dept/pending${deptId ? `?dept_id=${deptId}` : ''}`),
  acceptDeptTransfer: (id: string) =>
    request<{ message: string }>(`/api/v1/transfers/dept/${id}/accept`, { method: 'POST' }),
  rejectDeptTransfer: (id: string, reason?: string) =>
    request<{ message: string }>(`/api/v1/transfers/dept/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),
  getItemSerials: (itemId: string, locationId?: string) =>
    request<Asset[]>(`/api/v1/items/${itemId}/serials${locationId ? `?location_id=${locationId}` : ''}`),
});
