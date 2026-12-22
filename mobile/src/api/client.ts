import { getSecureItem } from '../lib/secureStorage';

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  process.env.API_SERVER_URL ??
  'https://glowlog-api.onrender.com';

const REQUEST_TIMEOUT_MS = 60_000;
const MAX_ATTEMPTS = 3;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

interface ApiErrorBody {
  error?: {
    message?: string;
    details?: {
      fieldErrors?: Record<string, string[] | undefined>;
      formErrors?: string[];
    };
  };
}

async function getAccessToken(): Promise<string | null> {
  return getSecureItem('glowlog.access');
}

function messageFromBody(body: ApiErrorBody | null, fallback: string): string {
  const fieldErrors = body?.error?.details?.fieldErrors;
  if (fieldErrors) {
    const parts = Object.entries(fieldErrors).flatMap(([field, messages]) =>
      (messages ?? []).map((message) => `${field}: ${message}`),
    );
    if (parts.length > 0) {
      return parts.join('\n');
    }
  }
  return body?.error?.message ?? fallback;
}

async function parseBody(response: Response): Promise<ApiErrorBody & { data?: unknown }> {
  const text = await response.text();
  if (!text) {
    return {};
  }
  try {
    return JSON.parse(text) as ApiErrorBody & { data?: unknown };
  } catch {
    throw new ApiError(
      response.ok
        ? 'The server returned an unexpected response. Please try again.'
        : 'The API is waking up. Wait a few seconds and try again.',
      response.status || 503,
    );
  }
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('The API took too long to respond. Check your connection and try again.', 408);
    }
    throw new ApiError('Cannot reach the GlowLog API. Check internet and try again.', 0);
  } finally {
    clearTimeout(timer);
  }
}

export async function wakeApi(): Promise<void> {
  try {
    await fetchWithTimeout(`${API_URL}/api/v1/health`, { method: 'GET' });
  } catch {
    // Login/register will retry if the free Render instance is still waking.
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const headers = new Headers(init.headers);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !path.startsWith('/api/v1/auth/')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetchWithTimeout(`${API_URL}${path}`, { ...init, headers });
      const json = await parseBody(response);
      if (!response.ok) {
        const retryable = response.status === 502 || response.status === 503 || response.status === 504;
        if (retryable && attempt < MAX_ATTEMPTS) {
          await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
          continue;
        }
        throw new ApiError(messageFromBody(json, 'Request failed'), response.status);
      }
      return json.data as T;
    } catch (error) {
      lastError = error;
      const retryable = error instanceof ApiError && (error.status === 0 || error.status === 408 || error.status >= 502);
      if (retryable && attempt < MAX_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
        continue;
      }
      throw error;
    }
  }
  throw lastError instanceof Error ? lastError : new ApiError('Request failed', 500);
}

export { API_URL };
