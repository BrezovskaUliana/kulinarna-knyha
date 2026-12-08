import { api } from './api.js';
import { forgetCategories } from './categories.js';

export const searchRecipes = (params, options) => api.get('/recipes', params, options);

export const getWhatToCook = ({ have, minCoverage }, options) =>
  api.get('/recipes/what-to-cook', { have, minCoverage }, options);

export const getRecipe = (idOrSlug, options) =>
  api.get(`/recipes/${encodeURIComponent(idOrSlug)}`, undefined, options);

// Категорії показують число опублікованих рецептів, тож зміна рецепта очищає їхній кеш
export const createRecipe = (data) => api.post('/recipes', data).then(forgetCategories);

export const updateRecipe = (id, data) => api.patch(`/recipes/${id}`, data).then(forgetCategories);

export const deleteRecipe = (id) => api.delete(`/recipes/${id}`).then(forgetCategories);

export const recipePdfUrl = (id, servings) =>
  servings === undefined ? `/api/recipes/${id}/pdf` : `/api/recipes/${id}/pdf?servings=${servings}`;
