import { api } from './api.js';
import { cached, clearCache } from './cache.js';

// Категорії разом із числом опублікованих рецептів. Зміни категорій і рецептів (зокрема
// модерація) очищають цей кеш, щоб нові числа прийшли з сервера
export const forgetCategories = clearCache('categories');

// Категорії потрібні підвалу, головній, каталогу й формі рецепта: запит спільний для всіх
export const getCategories = (options) =>
  cached('categories', () => api.get('/categories'), options?.signal);

export const createCategory = (data) => api.post('/categories', data).then(forgetCategories);

export const updateCategory = (id, data) =>
  api.patch(`/categories/${id}`, data).then(forgetCategories);

export const deleteCategory = (id) => api.delete(`/categories/${id}`).then(forgetCategories);
