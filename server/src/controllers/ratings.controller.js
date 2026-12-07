import * as ratingsService from '../services/ratings.service.js';
import { parsePagination } from '../utils/pagination.js';

// PUT /recipes/:id/rating — поставити або змінити свою оцінку
export async function rate(req, res) {
  res.json(await ratingsService.rateRecipe(req.params.id, req.user, req.validated.body));
}

// DELETE /recipes/:id/rating — прибрати свою оцінку
export async function remove(req, res) {
  await ratingsService.removeRating(req.params.id, req.user);
  res.status(204).end();
}

// GET /recipes/:id/ratings — сторінка оцінок рецепта
export async function list(req, res) {
  res.json(await ratingsService.listRatings(req.params.id, req.user, parsePagination(req.query)));
}
