import { api } from './api.js';

export const register = ({ name, email, password }) =>
  api.post('/auth/register', { name, email, password });

export const login = ({ email, password }) => api.post('/auth/login', { email, password });

export const logout = () => api.post('/auth/logout');

// Користувач поточної сесії: { user } або { user: null } для гостя; заблокованому — помилка 403
export const getMe = (options) => api.get('/auth/me', undefined, options);
