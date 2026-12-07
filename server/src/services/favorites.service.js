import { prisma } from '../models/prisma.js';
import { recipeSummaryInclude, toRecipeSummary } from '../models/recipe.model.js';
import { NotFoundError } from '../utils/errors.js';

// Обране користувача, нещодавно додані першими. Рецепт, який зняли з публікації,
// у списку не показується, хоча запис в обраному лишається.
export async function listFavorites(user) {
  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id, recipe: { status: 'PUBLISHED' } },
    orderBy: [{ createdAt: 'desc' }, { recipeId: 'desc' }],
    include: { recipe: { include: recipeSummaryInclude } },
  });
  return favorites.map((favorite) => toRecipeSummary(favorite.recipe));
}

// Додати в обране можна лише опублікований рецепт. upsert з порожнім update:
// повторне додавання нічого не змінює і не дає помилки унікальності.
export async function addFavorite(recipeId, user) {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { status: true },
  });
  if (!recipe || recipe.status !== 'PUBLISHED') {
    throw new NotFoundError('Рецепт не знайдено');
  }
  await prisma.favorite.upsert({
    where: { userId_recipeId: { userId: user.id, recipeId } },
    create: { userId: user.id, recipeId },
    update: {},
  });
}

// Прибрати з обраного; якщо рецепта там не було, це не помилка
export async function removeFavorite(recipeId, user) {
  await prisma.favorite.deleteMany({ where: { userId: user.id, recipeId } });
}
