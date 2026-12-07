import { api } from './api.js';

export const getFavorites = (options) => api.get('/favorites', undefined, options);

export const addFavorite = (recipeId) => api.post(`/favorites/${recipeId}`);

export const removeFavorite = (recipeId) => api.delete(`/favorites/${recipeId}`);
