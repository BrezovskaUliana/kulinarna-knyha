import { api } from './api.js';

export const getMyRecipes = (options) => api.get('/users/me/recipes', undefined, options);

export const getMyRatings = (options) => api.get('/users/me/ratings', undefined, options);
