import * as ratingsService from '../services/ratings.service.js';
import { parsePagination } from '../utils/pagination.js';
import { parseId } from '../utils/parseId.js';

// PUT /recipes/:id/rating — поставити або змінити свою оцінку
export async function rate(req, res) {
  const id = parseId(req.params.id);
  res.json(await ratingsService.rateRecipe(id, req.user, req.validated.body));
}

// DELETE /recipes/:id/rating — прибрати свою оцінку
export async function remove(req, res) {
  await ratingsService.removeRating(parseId(req.params.id), req.user);
  res.status(204).end();
}

// GET /recipes/:id/ratings — сторінка оцінок рецепта
export async function list(req, res) {
  const id = parseId(req.params.id);
  res.json(await ratingsService.listRatings(id, req.user, parsePagination(req.query)));
}
