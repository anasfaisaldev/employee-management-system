const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'peopledesk_token';

// Token browser ke localStorage me rakha jata hai taake refresh pe login bana rahe
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

// 401 aane par App.jsx yahan logout function register karta hai
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) { onUnauthorized = handler; }

async function request(path, options = {}) {
  const token = tokenStore.get();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }), // har request ke saath token
      ...options.headers
    }
  });
  const result = await response.json();
  // Token expire/invalid => auto logout (login request ki galat password wali 401 ko chhod kar)
  if (response.status === 401 && path !== '/auth/login') onUnauthorized();
  if (!response.ok) throw new Error(result.message || 'Request failed.');
  return result;
}

export const authApi = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  me: () => request('/auth/me')
};

export const employeeApi = {
  getAll: (params = '') => request(`/employees${params}`),
  create: (employee) => request('/employees', { method: 'POST', body: JSON.stringify(employee) }),
  update: (id, employee) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(employee) }),
  remove: (id) => request(`/employees/${id}`, { method: 'DELETE' })
};
