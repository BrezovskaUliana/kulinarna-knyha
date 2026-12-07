import * as ingredientsService from '../services/ingredients.service.js';
import { parseId } from '../utils/parseId.js';
import { parsePagination } from '../utils/pagination.js';

export async function list(req, res) {
  const { q, group } = req.query;
  res.json(await ingredientsService.listIngredients({ q, group, ...parsePagination(req.query) }));
}

export async function get(req, res) {
  res.json(await ingredientsService.getIngredient(parseId(req.params.id)));
}

export async function create(req, res) {
  res.status(201).json(await ingredientsService.createIngredient(req.validated.body));
}

export async function update(req, res) {
  const ingredient = await ingredientsService.updateIngredient(
    parseId(req.params.id),
    req.validated.body,
  );
  res.json(ingredient);
}

export async function remove(req, res) {
  await ingredientsService.deleteIngredient(parseId(req.params.id));
  res.status(204).end();
}
