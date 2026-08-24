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
    const errorMsg = resData.error?.message || `HTTP ${response.status} Error`;
    throw new Error(errorMsg);
  }

  return resData.data as T;
}
