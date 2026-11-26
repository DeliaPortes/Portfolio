// Client-side calls go to the same-origin proxy (/backend), server-side calls go straight to the PHP API.
export class ApiError extends Error {
  status: number; errors: Record<string, string>;
  constructor(message: string, status: number, errors: Record<string, string> = {}) { super(message); this.status = status; this.errors = errors; }
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { 'X-Requested-With': 'portfolio' };
  let body = init.body;
  if (init.json !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(init.json); }
  let res: Response;
  try {
    res = await fetch(`/backend/api${path}`, { ...init, body, headers: { ...headers, ...(init.headers as Record<string, string>) }, credentials: 'include' });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) throw new ApiError(data?.message || 'Something went wrong.', res.status, data?.errors || {});
  return data.data as T;
}

export async function serverApi<T>(path: string): Promise<T | null> {
  const base = (process.env.API_URL || 'http://localhost:8000').replace(/\/$/, '');
  try {
    const res = await fetch(`${base}/api${path}`, { next: { revalidate: 60 } });
    const data = await res.json();
    return data?.success ? (data.data as T) : null;
  } catch {
    return null;
  }
}
