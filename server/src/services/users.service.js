import { prisma } from '../models/prisma.js';
import { recipeSummaryInclude, toRecipeSummary } from '../models/recipe.model.js';

// Власні рецепти користувача в будь-якому статусі, спочатку нові.
// Причину відхилення автор бачить у своєму списку, щоб виправити рецепт.
export async function listOwnRecipes(user) {
  const rows = await prisma.recipe.findMany({
    where: { authorId: user.id },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: recipeSummaryInclude,
  });
  return rows.map((row) => ({ ...toRecipeSummary(row), rejectReason: row.rejectReason }));
}

// Оцінки користувача, спочатку змінені останніми. Лише опубліковані рецепти:
// рецепт, повернутий на модерацію, зникає зі списку, як і з чужих сторінок.
export async function listOwnRatings(user) {
  const ratings = await prisma.rating.findMany({
    where: { userId: user.id, recipe: { status: 'PUBLISHED' } },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    include: { recipe: { include: recipeSummaryInclude } },
  });
  return ratings.map((rating) => ({
    value: rating.value,
    comment: rating.comment,
    updatedAt: rating.updatedAt,
    recipe: toRecipeSummary(rating.recipe),
  }));
}
