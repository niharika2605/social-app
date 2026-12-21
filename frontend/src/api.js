const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Small wrapper around fetch: adds token, parses JSON, throws readable errors
async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const signup = (body) => request('/auth/signup', { method: 'POST', body });
export const login = (body) => request('/auth/login', { method: 'POST', body });
export const getPosts = (cursor) => request(`/posts?limit=8${cursor ? `&cursor=${cursor}` : ''}`);
export const createPost = (body, token) => request('/posts', { method: 'POST', body, token });
export const toggleLike = (id, token) => request(`/posts/${id}/like`, { method: 'POST', token });
export const addComment = (id, text, token) =>
  request(`/posts/${id}/comment`, { method: 'POST', body: { text }, token });
export const deletePost = (id, token) => request(`/posts/${id}`, { method: 'DELETE', token });