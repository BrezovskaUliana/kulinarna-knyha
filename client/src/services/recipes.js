import { api } from './api.js';

export const searchRecipes = (params, options) => api.get('/recipes', params, options);

export const getWhatToCook = ({ have, minCoverage }, options) =>
  api.get('/recipes/what-to-cook', { have, minCoverage }, options);

export const getRecipe = (idOrSlug, options) =>
  api.get(`/recipes/${encodeURIComponent(idOrSlug)}`, undefined, options);

export const createRecipe = (data) => api.post('/recipes', data);

export const updateRecipe = (id, data) => api.patch(`/recipes/${id}`, data);

export const deleteRecipe = (id) => api.delete(`/recipes/${id}`);

export const recipePdfUrl = (id, servings) =>
  servings === undefined ? `/api/recipes/${id}/pdf` : `/api/recipes/${id}/pdf?servings=${servings}`;
