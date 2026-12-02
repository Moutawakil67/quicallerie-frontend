import { ApiError } from './errors';

//const API_URL = import.meta?.env?.VITE_API_URL || 'http://127.0.0.1:8001';

const API_URL = import.meta?.env?.VITE_API_URL || 'https://quicallerie-backend.onrender.com';

const TOKEN_KEY = 'quincaillerie_auth_token';

export const USE_MOCK = import.meta?.env?.VITE_USE_MOCK === 'true';

export function getStoredToken() {
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (typeof localStorage === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      setStoredToken(null);
    }
    throw new ApiError(payload.message || 'Erreur serveur', {
      status: response.status,
      fieldErrors: payload.errors || {},
    });
  }

  return payload;
}

export function mockDelay(ms = 120) {
  if (typeof process !== 'undefined' && process.env?.VITEST) {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, ms));
}
