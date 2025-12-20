// API service functions
const API_BASE = '/api';

export async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export const api = {
  get: <T>(url: string) => fetchJSON<T>(url, { method: 'GET' }),
  post: <T>(url: string, data?: unknown) => 
    fetchJSON<T>(url, { method: 'POST', body: JSON.stringify(data) }),
  put: <T>(url: string, data?: unknown) => 
    fetchJSON<T>(url, { method: 'PUT', body: JSON.stringify(data) }),
  delete: <T>(url: string) => fetchJSON<T>(url, { method: 'DELETE' }),
};
