import { api } from './api.js';

export const getIngredients = ({ q, group, page, limit } = {}, options) =>
  api.get('/ingredients', { q, group, page, limit }, options);

export const getIngredient = (id, options) => api.get(`/ingredients/${id}`, undefined, options);

export const createIngredient = (data) => api.post('/ingredients', data);

export const updateIngredient = (id, data) => api.patch(`/ingredients/${id}`, data);

export const deleteIngredient = (id) => api.delete(`/ingredients/${id}`);
