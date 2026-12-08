import { PRODUCT_GROUP_CODES, normalizeText } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { AppError, BadRequestError, NotFoundError } from '../utils/errors.js';
import { toPage } from '../utils/pagination.js';

// Українське впорядкування: SQLite сортує за байтами, тож і, ї, є, ґ опинилися б після я
const collator = new Intl.Collator('uk');

// Скільки назв чи id можна передати в одному запиті: стільки ж уміщає найбільша сторінка
// (limit=48), тож уся пачка приходить однією відповіддю
const MAX_BATCH = 48;
const MAX_NAME_LENGTH = 100;

// Значення ?names чи ?ids як список: частини через кому без пробілів по краях; повторений
// параметр (?ids=1&ids=2) теж підходить. null — параметра немає або він порожній, як і для group
function splitBatch(value) {
  const text = Array.isArray(value) ? value.join(',') : (value ?? '');
  if (text.trim() === '') return null;
  return text.split(',').map((part) => part.trim());
}

// ?names: від 1 до 48 різних точних назв (регістр не важить), кожна непорожня й до 100 символів
function parseNames(value) {
  const parts = splitBatch(value);
  if (parts === null) return null;
  const names = new Set(parts.map(normalizeText));
  if (
    parts.some((part) => part === '' || part.length > MAX_NAME_LENGTH) ||
    names.size > MAX_BATCH
  ) {
    throw new BadRequestError(
      `Назви інгредієнтів: від 1 до ${MAX_BATCH} через кому, кожна до ${MAX_NAME_LENGTH} символів`,
    );
  }
  return names;
}

// ?ids: від 1 до 48 різних додатних цілих чисел (без нулів попереду, як id в адресі)
function parseIds(value) {
  const parts = splitBatch(value);
  if (parts === null) return null;
  const ids = new Set(parts.map(Number));
  if (
    parts.some((part) => !/^[1-9]\d*$/.test(part) || !Number.isSafeInteger(Number(part))) ||
    ids.size > MAX_BATCH
  ) {
    throw new BadRequestError(
      `Ідентифікатори інгредієнтів: від 1 до ${MAX_BATCH} додатних цілих чисел через кому`,
    );
  }
  return ids;
}

// Назву порівнюємо у JS через normalizeText: SQLite не розрізняє регістр лише в латиниці
async function assertNameFree(name, exceptId) {
  const wanted = normalizeText(name);
  const ingredients = await prisma.ingredient.findMany({ select: { id: true, name: true } });
  if (ingredients.some((item) => item.id !== exceptId && normalizeText(item.name) === wanted)) {
    throw new AppError(409, 'NAME_TAKEN', 'Інгредієнт з такою назвою вже є в довіднику');
  }
}

// Список довідника: текст q, група, точні назви (names) і id (ids) діють разом
export async function listIngredients({ q, group, names, ids, page, limit, skip }) {
  const hasGroup = typeof group === 'string' && group !== '';
  if (hasGroup && !PRODUCT_GROUP_CODES.includes(group)) {
    throw new BadRequestError('Невідома група продуктів');
  }
  const nameSet = parseNames(names);
  const idSet = parseIds(ids);
  const ingredients = await prisma.ingredient.findMany({ where: hasGroup ? { group } : {} });
  const needle = typeof q === 'string' ? normalizeText(q) : '';
  const found = ingredients
    .filter((item) => normalizeText(item.name).includes(needle))
    .filter((item) => nameSet === null || nameSet.has(normalizeText(item.name)))
    .filter((item) => idSet === null || idSet.has(item.id))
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
