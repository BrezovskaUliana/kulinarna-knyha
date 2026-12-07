import * as searchService from '../services/search.service.js';

// GET /recipes — сторінка результатів пошуку
export async function search(req, res) {
  res.json(await searchService.searchPublished(req.validated.query));
}

// GET /recipes/what-to-cook — рецепти з наявних продуктів
export async function whatToCook(req, res) {
  res.json(await searchService.whatToCook(req.validated.query));
}

// GET /recipes/:idOrSlug — сторінка рецепта
export async function getRecipe(req, res) {
  res.json(await searchService.getRecipeDetail(req.params.idOrSlug, req.user));
}
