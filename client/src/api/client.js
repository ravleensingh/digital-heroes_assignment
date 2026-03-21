const API_URL = import.meta.env.VITE_API_URL || '/api';

const getTokens = () => ({
  access: localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken'),
  refresh: localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken'),
});

const setTokens = (access, refresh) => {
  const storage = localStorage.getItem('accessToken') ? localStorage : sessionStorage;
  if (access) storage.setItem('accessToken', access);
  if (refresh) storage.setItem('refreshToken', refresh);
};

const request = async (endpoint, options = {}) => {
  const { access, refresh } = getTokens();

  const headers = {
    ...(!(options.body instanceof FormData) && { 'Content-Type': 'application/json' }),
    ...(access && { Authorization: `Bearer ${access}` }),
    ...(refresh && { 'x-refresh-token': refresh }),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  const newAccess = res.headers.get('x-access-token');
  const newRefresh = res.headers.get('x-refresh-token');
  if (newAccess || newRefresh) setTokens(newAccess, newRefresh);

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.details = data.details;
    throw err;
  }

  return data;
};

export const api = {
  get: (url, opts) => request(url, { method: 'GET', ...opts }),
  post: (url, body, opts) => request(url, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body), ...opts }),
  put: (url, body, opts) => request(url, { method: 'PUT', body: body instanceof FormData ? body : JSON.stringify(body), ...opts }),
  delete: (url, opts) => request(url, { method: 'DELETE', ...opts }),
};
