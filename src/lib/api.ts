import type { AuthUser, LinkFormValues, LinkItem } from '../types/link';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError('Cannot reach the backend server. Make sure it is running on port 4000.', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === 'string' ? data.error : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const authApi = {
  me: () => request<{ user: AuthUser }>('/api/auth/me'),
  login: (email: string, password: string) =>
    request<{ user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string) =>
    request<{ user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () =>
    request<{ message: string }>('/api/auth/logout', {
      method: 'POST',
    }),
};

export const linksApi = {
  list: () => request<{ links: LinkItem[] }>('/api/links'),
  create: (values: LinkFormValues) =>
    request<{ link: LinkItem }>('/api/links', {
      method: 'POST',
      body: JSON.stringify(values),
    }),
  update: (id: string, values: LinkFormValues) =>
    request<{ link: LinkItem }>(`/api/links/${id}`, {
      method: 'PUT',
      body: JSON.stringify(values),
    }),
  toggleFavorite: (id: string, isFavorite?: boolean) =>
    request<{ link: LinkItem }>(`/api/links/${id}/favorite`, {
      method: 'PATCH',
      body: JSON.stringify(isFavorite === undefined ? {} : { isFavorite }),
    }),
  toggleUnread: (id: string, isUnread?: boolean) =>
    request<{ link: LinkItem }>(`/api/links/${id}/unread`, {
      method: 'PATCH',
      body: JSON.stringify(isUnread === undefined ? {} : { isUnread }),
    }),
  remove: (id: string) =>
    request<{ message: string }>(`/api/links/${id}`, {
      method: 'DELETE',
    }),
};
