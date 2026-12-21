import { getSecureItem } from '../lib/secureStorage';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  process.env.API_SERVER_URL ??
  'https://glowlog-api.onrender.com';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

async function getAccessToken(): Promise<string | null> {
  return getSecureItem('glowlog.access');
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body && !(init.body instanceof Uint8Array) && typeof init.body !== 'string') {
    headers.set('Content-Type', 'application/json');
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  const json = (await response.json()) as { data?: T; error?: { message: string } };
  if (!response.ok) {
    throw new ApiError(json.error?.message ?? 'Request failed', response.status);
  }
  return json.data as T;
}

export { API_URL };
