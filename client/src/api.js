const TOKEN_KEY = 'shopledger_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  if (res.status === 401 && path !== '/auth/login' && path !== '/auth/register') {
    setToken(null);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error([data.error, ...(data.details || [])].filter(Boolean).join(': ') || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

const qs = (o) => {
  const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v !== undefined && v !== null));
  return p.toString() ? `?${p}` : '';
};

export const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  dashboard: () => request('/dashboard'),
  customers: (filters = {}) => request('/customers' + qs(filters)),
  customer: (id) => request(`/customers/${id}`),
  createCustomer: (b) => request('/customers', { method: 'POST', body: b }),
  updateCustomer: (id, b) => request(`/customers/${id}`, { method: 'PUT', body: b }),
  deleteCustomer: (id) => request(`/customers/${id}`, { method: 'DELETE' }),
  transactions: (id) => request(`/customers/${id}/transactions`),
  addTransaction: (id, b) => request(`/customers/${id}/transactions`, { method: 'POST', body: b }),
  deleteTransaction: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),
};

export const money = (n = 0) =>
  Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export const day = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });