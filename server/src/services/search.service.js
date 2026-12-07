import {
  filterRecipes,
  globalMeanRating,
  rankByAvailability,
  sortRecipes,
  toTerms,
} from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import {
  canViewRecipe,
  recipeDetailInclude,
  recipeSummaryInclude,
  toRecipeDetail,
  toRecipeSummary,
  toSearchItem,
} from '../models/recipe.model.js';
import { NotFoundError } from '../utils/errors.js';
import { toPage } from '../utils/pagination.js';
import { parseId } from '../utils/parseId.js';

// Умови, які SQL перевіряє точно і за індексами: статус, категорія, складність.
// Суму prep + cook Prisma порівняти не вміє, тому тут кожен час окремо не більший за maxTime:
// так зайвих рецептів не відкинемо, а точну умову prep + cook ≤ maxTime перевірить filterRecipes.
function prefilter(criteria) {
  const where = { status: 'PUBLISHED' };
  if (criteria.category) {
    where.category = { slug: criteria.category };
  }
  if (criteria.difficulty.length > 0) {
    where.difficulty = { in: criteria.difficulty };
  }
  if (criteria.maxTime !== undefined) {
    where.prepMinutes = { lte: criteria.maxTime };
    where.cookMinutes = { lte: criteria.maxTime };
  }
  return where;
}

// Пошук опублікованих рецептів у два кроки. SQL лише звужує вибірку за точними полями,
// а текст (без урахування регістру кирилиці), інгредієнти, калорійність, рейтинг і сортування
// перевіряють спільні функції пошуку з @cookbook/shared.
// Середню оцінку по сайту C для байєсівського рейтингу рахуємо за всіма опублікованими
// рецептами, а не лише за відібраними SQL: інакше порядок «за рейтингом» залежав би
// від обраної категорії чи часу.
export async function searchPublished(criteria) {
  const [rows, allRatings] = await Promise.all([
    prisma.recipe.findMany({ where: prefilter(criteria), include: recipeSummaryInclude }),
    prisma.recipe.findMany({
      where: { status: 'PUBLISHED' },
      select: { ratingAvg: true, ratingCount: true },
    }),
  ]);
  const found = filterRecipes(rows.map(toSearchItem), criteria);
  const sorted = sortRecipes(
    found,
    criteria.sort,
    toTerms(criteria.q),
    globalMeanRating(allRatings),
  );
  const { page, limit } = criteria;
  const pageItems = sorted.slice((page - 1) * limit, page * limit);
  // Для відповіді беремо повні рядки з бази за id знайдених рецептів
  const rowsById = new Map(rows.map((row) => [row.id, row]));
  const items = pageItems.map((item) => toRecipeSummary(rowsById.get(item.id)));
  return toPage(items, sorted.length, page, limit);
}

// «Що приготувати»: опубліковані рецепти, для яких у користувача є достатня частка продуктів
export async function whatToCook({ have, minCoverage }) {
  const rows = await prisma.recipe.findMany({
    where: { status: 'PUBLISHED' },
    include: recipeSummaryInclude,
  });
  const rowsById = new Map(rows.map((row) => [row.id, row]));
  const ranked = rankByAvailability(rows.map(toSearchItem), have, { minCoverage });
  return ranked.map((result) => ({
    recipe: toRecipeSummary(rowsById.get(result.recipe.id)),
    coverage: result.coverage,
    matched: result.matched,
    missing: result.missing,
  }));
}

// Рецепт за id або за slug; null, якщо такого немає. Параметр лише з цифр — це id
// (slug з самих цифр не створюється, див. recipes.service.js), тому 0, 007 чи завелике
// число дають 400, як і некоректний id на інших адресах.
async function findRecipe(idOrSlug) {
  const where = /^\d+$/.test(idOrSlug) ? { id: parseId(idOrSlug) } : { slug: idOrSlug };
  return prisma.recipe.findUnique({ where, include: recipeDetailInclude });
}

// Рецепт, який user може бачити, разом із кроками. Чужий неопублікований рецепт дає 404,
// а не 403: інакше сторонній міг би з’ясувати, які id і slug існують.
export async function findVisibleRecipe(idOrSlug, user) {
  const recipe = await findRecipe(idOrSlug);
  if (!recipe || !canViewRecipe(recipe, user)) {
    throw new NotFoundError('Рецепт не знайдено');
  }
  return recipe;
}

// Сторінка рецепта; для користувача, який увійшов, ще й чи рецепт в обраному і його оцінка
export async function getRecipeDetail(idOrSlug, user) {
  const recipe = await findVisibleRecipe(idOrSlug, user);
  let isFavorite = false;
  let myRating = null;
  if (user) {
    const key = { userId_recipeId: { userId: user.id, recipeId: recipe.id } };
    const [favorite, rating] = await Promise.all([
      prisma.favorite.findUnique({ where: key }),
      prisma.rating.findUnique({ where: key, select: { value: true, comment: true } }),
    ]);
    isFavorite = favorite !== null;
    myRating = rating;
  }
  return toRecipeDetail(recipe, { user, isFavorite, myRating });
}
