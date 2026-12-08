import { api } from './api.js';
import { forgetCategories } from './categories.js';

export const getAdminRecipes = ({ status, page } = {}, options) =>
  api.get('/admin/recipes', { status, page }, options);

// Публікація чи відхилення змінює число опублікованих рецептів у категорії
export const setRecipeStatus = (id, { status, reason }) =>
  api.patch(`/admin/recipes/${id}/status`, { status, reason }).then(forgetCategories);

export const getAdminUsers = ({ q, page } = {}, options) =>
  api.get('/admin/users', { q, page }, options);

export const updateAdminUser = (id, { role, isBlocked }) =>
  api.patch(`/admin/users/${id}`, { role, isBlocked });

export const getAdminStats = (options) => api.get('/admin/stats', undefined, options);
