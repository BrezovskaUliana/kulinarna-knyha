import * as usersService from '../services/users.service.js';

// GET /users/me/recipes — мої рецепти
export async function myRecipes(req, res) {
  res.json(await usersService.listOwnRecipes(req.user));
}

// GET /users/me/ratings — мої оцінки
export async function myRatings(req, res) {
  res.json(await usersService.listOwnRatings(req.user));
}
