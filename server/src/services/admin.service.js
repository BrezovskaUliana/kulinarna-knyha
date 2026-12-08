import { RECIPE_STATUS, ROLES, normalizeText } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { thumbUrlOf } from '../models/recipe.model.js';
import { publicUserSelect } from '../models/user.model.js';
import { AppError, BadRequestError, NotFoundError } from '../utils/errors.js';
import { toPage } from '../utils/pagination.js';

// Поля рецепта для списку модерації: автор і категорія лише з id та назвою
const moderationSelect = {
  id: true,
  slug: true,
  title: true,
  status: true,
  rejectReason: true,
  imageUrl: true,
  author: { select: { id: true, name: true } },
  category: { select: { id: true, name: true } },
  createdAt: true,
  updatedAt: true,
};

// Без параметра status показуємо рецепти, що чекають на модерацію
export async function listRecipes({ status = RECIPE_STATUS.PENDING, page, limit, skip, take }) {
  if (!Object.values(RECIPE_STATUS).includes(status)) {
    throw new BadRequestError('Невідомий статус рецепта');
  }
  const where = { status };
  const [items, total] = await prisma.$transaction([
    prisma.recipe.findMany({
      where,
      select: moderationSelect,
      // Спершу нещодавно змінені; id розрізняє рецепти з однаковим часом
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
    }),
    prisma.recipe.count({ where }),
  ]);
  // Мініатюра в списку модерації бере зменшену копію фото, якщо вона є (як картки каталогу)
  const withThumbs = items.map((item) => ({ ...item, thumbUrl: thumbUrlOf(item.imageUrl) }));
  return toPage(withThumbs, total, page, limit);
}

// Опублікований рецепт не має причини відхилення, тож стара причина стирається
export async function setRecipeStatus(id, { status, reason }) {
  const recipe = await prisma.recipe.findUnique({ where: { id }, select: { id: true } });
  if (!recipe) {
    throw new NotFoundError('Рецепт не знайдено');
  }
  return prisma.recipe.update({
    where: { id },
    data: { status, rejectReason: status === RECIPE_STATUS.REJECTED ? reason : null },
    select: { id: true, status: true, rejectReason: true },
  });
}

// Пошук за ім’ям і поштою — у JS через normalizeText:
// SQLite не розрізняє великі й малі літери лише в латиниці
export async function listUsers({ q, page, limit, skip }) {
  const users = await prisma.user.findMany({
    select: publicUserSelect,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
  const needle = typeof q === 'string' ? normalizeText(q) : '';
  const found = needle
    ? users.filter(
        (user) =>
          normalizeText(user.name).includes(needle) || normalizeText(user.email).includes(needle),
      )
    : users;
  return toPage(found.slice(skip, skip + limit), found.length, page, limit);
}

// Адміністратор не може зняти з себе роль чи заблокувати себе, тож у системі завжди
// лишається хоча б один адміністратор. Блокування діє одразу: requireAuth читає
// користувача з бази на кожен запит.
export async function updateUser(adminId, id, { role, isBlocked }) {
  if (id === adminId) {
    throw new AppError(
      409,
      'CANNOT_MODIFY_SELF',
      'Не можна змінити власну роль або заблокувати себе',
    );
  }
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) {
    throw new NotFoundError('Користувача не знайдено');
  }
  // undefined у data означає «не змінювати»
  return prisma.user.update({ where: { id }, data: { role, isBlocked }, select: publicUserSelect });
}

// Усі лічильники читаються однією транзакцією, тож числа узгоджені між собою
export async function getStats() {
  const [users, admins, blockedUsers, recipeGroups, ratings, ingredients, categories] =
    await prisma.$transaction([
      prisma.user.count(),
      prisma.user.count({ where: { role: ROLES.ADMIN } }),
      prisma.user.count({ where: { isBlocked: true } }),
      prisma.recipe.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.rating.count(),
      prisma.ingredient.count(),
      prisma.category.count(),
    ]);
  // Статуса без жодного рецепта немає серед груп, тому всі статуси спершу з нулем
  const recipes = { PUBLISHED: 0, PENDING: 0, REJECTED: 0 };
  for (const group of recipeGroups) {
    recipes[group.status] = group._count._all;
  }
  return { users, admins, blockedUsers, recipes, ratings, ingredients, categories };
}
