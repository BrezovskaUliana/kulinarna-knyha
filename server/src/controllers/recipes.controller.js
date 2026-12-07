import * as recipesService from '../services/recipes.service.js';
import { parseId } from '../utils/parseId.js';

// req.user встановлює requireAuth, req.validated.body — validate()

export async function create(req, res) {
  res.status(201).json(await recipesService.createRecipe(req.validated.body, req.user));
}

export async function update(req, res) {
  const recipe = await recipesService.updateRecipe(
    parseId(req.params.id),
    req.validated.body,
    req.user,
  );
  res.json(recipe);
}

export async function remove(req, res) {
  await recipesService.deleteRecipe(parseId(req.params.id), req.user);
  res.status(204).end();
}
