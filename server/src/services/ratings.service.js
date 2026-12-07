import { average } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { canViewRecipe, parseId } from '../models/recipe.model.js';
import { AppError, NotFoundError } from '../utils/errors.js';
import { toPage } from '../utils/pagination.js';

// Рецепт за id з адреси з полями для перевірок і перерахунку оцінок;
// null, якщо id некоректний або такого рецепта немає
async function findRecipe(idParam) {
  const id = parseId(idParam);
  if (id === null) {
    return null;
  }
  return prisma.recipe.findUnique({
    where: { id },
    select: { id: true, status: true, authorId: true, updatedAt: true },
  });
}

// Середню оцінку й кількість оцінок рахуємо заново з усіх оцінок рецепта функцією average,
// як і seed. Виклик стоїть у тій самій транзакції, що й зміна оцінки, тож ratingAvg
// і ratingCount завжди збігаються з таблицею оцінок.
// updatedAt означає останню зміну вмісту рецепта, тому передаємо його незмінним:
// інакше Prisma поставила б поточний час.
async function updateRecipeRating(tx, recipe) {
  const ratings = await tx.rating.findMany({
    where: { recipeId: recipe.id },
    select: { value: true },
  });
  const values = ratings.map((rating) => rating.value);
  return tx.recipe.update({
    where: { id: recipe.id },
    data: { ratingAvg: average(values), ratingCount: values.length, updatedAt: recipe.updatedAt },
    select: { ratingAvg: true, ratingCount: true },
  });
}

// Поставити або змінити свою оцінку опублікованого рецепта (одна оцінка на користувача)
export async function rateRecipe(idParam, user, { value, comment }) {
  const recipe = await findRecipe(idParam);
  if (!recipe || recipe.status !== 'PUBLISHED') {
    throw new NotFoundError('Рецепт не знайдено');
  }
  // Оцінка автора власного рецепта лише завищувала б його рейтинг
  if (recipe.authorId === user.id) {
    throw new AppError(403, 'OWN_RECIPE', 'Не можна оцінити власний рецепт');
  }
  // Нова оцінка повністю замінює попередню: коментар, якого немає в запиті, стирається
  const data = { value, comment: comment ?? null };
  return prisma.$transaction(async (tx) => {
    const rating = await tx.rating.upsert({
      where: { userId_recipeId: { userId: user.id, recipeId: recipe.id } },
      create: { userId: user.id, recipeId: recipe.id, ...data },
      update: data,
    });
    const { ratingAvg, ratingCount } = await updateRecipeRating(tx, recipe);
    return { ratingAvg, ratingCount, myRating: { value: rating.value, comment: rating.comment } };
  });
}

// Прибрати свою оцінку. Статус рецепта не перевіряємо: оцінку можна забрати і тоді,
// коли рецепт повернули на модерацію. Повторне видалення нічого не змінює.
export async function removeRating(idParam, user) {
  const recipe = await findRecipe(idParam);
  if (!recipe) {
    throw new NotFoundError('Рецепт не знайдено');
  }
  await prisma.$transaction(async (tx) => {
    await tx.rating.deleteMany({ where: { userId: user.id, recipeId: recipe.id } });
    await updateRecipeRating(tx, recipe);
  });
}

// Сторінка оцінок рецепта, спочатку нові. Про автора оцінки віддаємо лише id та ім’я, без пошти.
export async function listRatings(idParam, user, { page, limit, skip, take }) {
  const recipe = await findRecipe(idParam);
  // Оцінки чужого неопублікованого рецепта ховаємо так само, як і сам рецепт
  if (!recipe || !canViewRecipe(recipe, user)) {
    throw new NotFoundError('Рецепт не знайдено');
  }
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
