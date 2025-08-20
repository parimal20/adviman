// Simple auth token helpers using localStorage
import { apiUrl } from '../config';

const TOKEN_KEY = 'am_token';

function notifyAuthChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-changed'));
  }
}

export type LoginResponse = {
  access_token: string;
  token_type: string;
};

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  notifyAuthChanged();
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  notifyAuthChanged();
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function getClaims(): any | null {
  const t = getToken();
  if (!t) return null;
  const parts = t.split('.');
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch {
    return null;
  }
}

export function hasAdminPerm(): boolean {
  const c = getClaims();
  if (!c) return false;
  const perms: any[] = Array.isArray(c.perms) ? c.perms : [];
  return perms.includes('*') || perms.includes('admin') || c.role === 'admin';
}

export function hasPerm(...required: string[]): boolean {
  const c = getClaims();
  if (!c) return false;
  const perms: any[] = Array.isArray(c.perms) ? c.perms : [];
  if (perms.includes('*') || c.role === 'admin') return true;
  return required.some(p => perms.includes(p));
}

export function hasRole(role: string): boolean {
  const c = getClaims();
  return !!c && c.role === role;
}

// Call backend login endpoint
export async function login(username: string, password: string): Promise<LoginResponse> {
  const url = apiUrl('/auth/login');
  const user = username; // pass raw; backend will handle username/email tolerance

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: user, password }).toString(),
  });

  if (!res.ok) {
    const msg = await res.text();
    throw new Error(msg || 'Login failed');
  }

  const data = (await res.json()) as LoginResponse;
  setToken(data.access_token);
  return data;
}

// Wrapper to add Authorization header when token exists
export async function apiFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const token = getToken();
  const headers = new Headers(init.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(input, { ...init, headers });
  if (res.status === 401) {
    clearToken();
    if (typeof window !== 'undefined') window.location.href = '/login';
  }
  return res;
}
