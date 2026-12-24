import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://ems-r56y.onrender.com';
// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const TOKEN_STORAGE_KEY = 'edu_expert_tokens';
const pendingRequests = new Set();
let nextRequestId = 0;
let loadingFailsafe = null;

function updateRequestLoading(config, active) {
  if (!config?._loadingRequestId) return;
  if (active) pendingRequests.add(config._loadingRequestId);
  else pendingRequests.delete(config._loadingRequestId);
  const isLoading = pendingRequests.size > 0;

  if (isLoading && !loadingFailsafe) {
    loadingFailsafe = window.setTimeout(() => {
      pendingRequests.clear();
      loadingFailsafe = null;
      window.__eduApiLoading = false;
      window.dispatchEvent(
        new CustomEvent('edu-api-loading', { detail: false })
      );
    }, 10000);
  } else if (!isLoading && loadingFailsafe) {
    window.clearTimeout(loadingFailsafe);
    loadingFailsafe = null;
  }

  window.__eduApiLoading = isLoading;
  window.dispatchEvent(new CustomEvent('edu-api-loading', { detail: isLoading }));
}

export function getStoredTokens() {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens) {
  if (!tokens) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return;
  }

  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

export function resolveApiUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url}`;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  // Keep the login screen focused on its own submit state. Start the app-wide
  // loading indicator only for the data requests that follow successful login.
  config._tracksLoading = !config.url?.includes('/api/v1/auth/login');
  if (config._tracksLoading) {
    config._loadingRequestId = ++nextRequestId;
    updateRequestLoading(config, true);
  }
  const tokens = getStoredTokens();
  if (tokens?.access_token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${tokens.access_token}`;
  }
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => {
    if (response.config._tracksLoading) updateRequestLoading(response.config, false);
    return response;
  },
  async (error) => {
    if (error.config?._tracksLoading) updateRequestLoading(error.config, false);
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/api/v1/auth/login') &&
      !originalRequest.url?.includes('/api/v1/auth/refresh')
    ) {
      const tokens = getStoredTokens();
      if (tokens?.refresh_token) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${API_BASE_URL}/api/v1/auth/refresh`, {
                refresh_token: tokens.refresh_token,
              })
              .finally(() => {
                refreshPromise = null;
              });
          }
          const res = await refreshPromise;
          setStoredTokens({
            access_token: res.data.access_token,
            refresh_token: res.data.refresh_token,
          });
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${res.data.access_token}`;
          return api(originalRequest);
        } catch {
          setStoredTokens(null);
          window.dispatchEvent(new Event('edu-auth-expired'));
        }
      } else {
        setStoredTokens(null);
        window.dispatchEvent(new Event('edu-auth-expired'));
      }
    }
    return Promise.reject(error);
  }
);

/**
 * OAuth2PasswordRequestForm login request using application/x-www-form-urlencoded.
 */
export async function loginOAuth2({ username, password, scope = '' }) {
  const form = new URLSearchParams();
  form.append('username', username);
  form.append('password', password);
  if (scope) {
    form.append('scope', scope);
  }
  const { data } = await api.post('/api/v1/auth/login', form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  return data;
}

/**
 * Fetch an authenticated PDF or CSV endpoint and open it in a new browser tab.
 */
export async function openAuthenticatedBlob(url, fallbackFilename = 'document.pdf') {
  const response = await api.get(url, { responseType: 'blob' });
  const blobUrl = URL.createObjectURL(response.data);
  const win = window.open(blobUrl, '_blank', 'noopener,noreferrer');
  if (!win) {
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fallbackFilename;
    link.click();
  }
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
}
