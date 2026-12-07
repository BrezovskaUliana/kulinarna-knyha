import { PRODUCT_GROUP_CODES, normalizeText } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { AppError, BadRequestError, NotFoundError } from '../utils/errors.js';
import { toPage } from '../utils/pagination.js';

// Українське впорядкування: SQLite сортує за байтами, тож і, ї, є, ґ опинилися б після я
const collator = new Intl.Collator('uk');

// Назву порівнюємо у JS через normalizeText: SQLite не розрізняє регістр лише в латиниці
async function assertNameFree(name, exceptId) {
  const wanted = normalizeText(name);
  const ingredients = await prisma.ingredient.findMany({ select: { id: true, name: true } });
  if (ingredients.some((item) => item.id !== exceptId && normalizeText(item.name) === wanted)) {
    throw new AppError(409, 'NAME_TAKEN', 'Інгредієнт з такою назвою вже є в довіднику');
  }
}

export async function listIngredients({ q, group, page, limit, skip }) {
  const hasGroup = typeof group === 'string' && group !== '';
  if (hasGroup && !PRODUCT_GROUP_CODES.includes(group)) {
    throw new BadRequestError('Невідома група продуктів');
  }
  const ingredients = await prisma.ingredient.findMany({ where: hasGroup ? { group } : {} });
  const needle = typeof q === 'string' ? normalizeText(q) : '';
  const found = ingredients
    .filter((item) => normalizeText(item.name).includes(needle))
    .sort((a, b) => collator.compare(a.name, b.name));
  return toPage(found.slice(skip, skip + limit), found.length, page, limit);
}

export async function getIngredient(id) {
  const ingredient = await prisma.ingredient.findUnique({ where: { id } });
  if (!ingredient) {
    throw new NotFoundError('Інгредієнт не знайдено');
  }
  return ingredient;
}

export async function createIngredient(input) {
  await assertNameFree(input.name);
  return prisma.ingredient.create({ data: input });
}

export async function updateIngredient(id, input) {
  await getIngredient(id);
  if (input.name !== undefined) {
    await assertNameFree(input.name, id);
  }
  // undefined у data означає «не змінювати», null очищає необов’язкове число
  return prisma.ingredient.update({ where: { id }, data: input });
}

export async function deleteIngredient(id) {
  await getIngredient(id);
  if ((await prisma.recipeIngredient.count({ where: { ingredientId: id } })) > 0) {
    throw new AppError(
      409,
      'INGREDIENT_IN_USE',
      'Інгредієнт використовується в рецептах, тому його не можна видалити',
    );
  }
  // У списках покупок назва лишається, зв’язок із довідником обнуляється сам
  await prisma.ingredient.delete({ where: { id } });
}
