import * as favoritesService from '../services/favorites.service.js';

// GET /favorites — обрані рецепти користувача
export async function listFavorites(req, res) {
  res.json(await favoritesService.listFavorites(req.user));
}

// POST /favorites/:recipeId — додати рецепт в обране
export async function addFavorite(req, res) {
  await favoritesService.addFavorite(req.params.recipeId, req.user);
  res.status(201).end();
}

// DELETE /favorites/:recipeId — прибрати рецепт з обраного
export async function removeFavorite(req, res) {
  await favoritesService.removeFavorite(req.params.recipeId, req.user);
  res.status(204).end();
}
