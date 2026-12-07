import { api } from './api.js';

export const getShoppingLists = (options) => api.get('/shopping-lists', undefined, options);

export const createShoppingList = ({ title, recipes }) =>
  api.post('/shopping-lists', { title, recipes });

export const getShoppingList = (id, options) =>
  api.get(`/shopping-lists/${id}`, undefined, options);

export const updateShoppingListItem = (listId, itemId, { checked }) =>
  api.patch(`/shopping-lists/${listId}/items/${itemId}`, { checked });

export const deleteShoppingList = (id) => api.delete(`/shopping-lists/${id}`);

export const shoppingListPdfUrl = (id) => `/api/shopping-lists/${id}/pdf`;
