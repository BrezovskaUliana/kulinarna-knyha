import { api } from './api.js';

export const rateRecipe = (recipeId, { value, comment }) =>
  api.put(`/recipes/${recipeId}/rating`, { value, comment });

export const deleteRating = (recipeId) => api.delete(`/recipes/${recipeId}/rating`);

export const getRecipeRatings = (recipeId, page, options) =>
  api.get(`/recipes/${recipeId}/ratings`, { page }, options);
