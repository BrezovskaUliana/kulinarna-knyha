import { average } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { canViewRecipe } from '../models/recipe.model.js';
import { AppError, ConflictError, NotFoundError } from '../utils/errors.js';
import { toPage } from '../utils/pagination.js';

// Рецепт з полями для перевірок, якщо user може його бачити. Оцінки чужого
// неопублікованого рецепта ховаємо так само, як і сам рецепт: він дає такий самий 404,
// як і неіснуючий, інакше сторонній міг би з’ясувати, які id існують.
async function findVisibleRecipe(recipeId, user) {
  const recipe = await prisma.recipe.findUnique({
    where: { id: recipeId },
    select: { id: true, status: true, authorId: true },
  });
  if (!recipe || !canViewRecipe(recipe, user)) {
    throw new NotFoundError('Рецепт не знайдено');
  }
  return recipe;
}

// Середню оцінку й кількість оцінок рахуємо заново з усіх оцінок рецепта функцією average,
// як і seed. Виклик стоїть у тій самій транзакції, що й зміна оцінки, тож ratingAvg
// і ratingCount завжди збігаються з таблицею оцінок.
// updatedAt означає останню зміну вмісту рецепта, тому передаємо його незмінним:
// інакше Prisma поставила б поточний час. Читаємо його вже в транзакції: адаптер
// better-sqlite3 пускає транзакції лише по одній, а зміна рецепта теж іде транзакцією
// (вона переписує кроки й інгредієнти), тож свіжіший час правки тут не перезапишеться.
async function updateRecipeRating(tx, recipeId) {
  const ratings = await tx.rating.findMany({ where: { recipeId }, select: { value: true } });
  const values = ratings.map((rating) => rating.value);
  const { updatedAt } = await tx.recipe.findUniqueOrThrow({
    where: { id: recipeId },
    select: { updatedAt: true },
  });
  return tx.recipe.update({
    where: { id: recipeId },
    data: { ratingAvg: average(values), ratingCount: values.length, updatedAt },
    select: { ratingAvg: true, ratingCount: true },
  });
}

// Поставити або змінити свою оцінку опублікованого рецепта (одна оцінка на користувача)
export async function rateRecipe(recipeId, user, { value, comment }) {
  const recipe = await findVisibleRecipe(recipeId, user);
  // Оцінка автора власного рецепта лише завищувала б його рейтинг
  if (recipe.authorId === user.id) {
    throw new AppError(403, 'OWN_RECIPE', 'Не можна оцінити власний рецепт');
  }
  // Сюди неопублікований чужий рецепт доходить лише в адміністратора
  if (recipe.status !== 'PUBLISHED') {
    throw new ConflictError('Оцінити можна лише опублікований рецепт');
  }
  // Нова оцінка повністю замінює попередню: коментар, якого немає в запиті, стирається
  const data = { value, comment: comment ?? null };
  return prisma.$transaction(async (tx) => {
    const rating = await tx.rating.upsert({
      where: { userId_recipeId: { userId: user.id, recipeId: recipe.id } },
      create: { userId: user.id, recipeId: recipe.id, ...data },
      update: data,
    });
    const { ratingAvg, ratingCount } = await updateRecipeRating(tx, recipe.id);
    return { ratingAvg, ratingCount, myRating: { value: rating.value, comment: rating.comment } };
  });
}

// Прибрати свою оцінку з рецепта, який користувач бачить. Повторне видалення нічого не змінює.
export async function removeRating(recipeId, user) {
  const recipe = await findVisibleRecipe(recipeId, user);
  await prisma.$transaction(async (tx) => {
    await tx.rating.deleteMany({ where: { userId: user.id, recipeId: recipe.id } });
    await updateRecipeRating(tx, recipe.id);
  });
}

// Сторінка оцінок рецепта, спочатку нові. Про автора оцінки віддаємо лише id та ім’я, без пошти.
export async function listRatings(recipeId, user, { page, limit, skip, take }) {
  const recipe = await findVisibleRecipe(recipeId, user);
  const where = { recipeId: recipe.id };
  const [items, total] = await Promise.all([
    prisma.rating.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
      select: {
        value: true,
        comment: true,
        createdAt: true,
        user: { select: { id: true, name: true } },
      },
    }),
    prisma.rating.count({ where }),
  ]);
  return toPage(items, total, page, limit);
}
