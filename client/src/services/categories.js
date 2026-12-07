import { api } from './api.js';

export const getCategories = (options) => api.get('/categories', undefined, options);

export const createCategory = (data) => api.post('/categories', data);

export const updateCategory = (id, data) => api.patch(`/categories/${id}`, data);

export const deleteCategory = (id) => api.delete(`/categories/${id}`);
