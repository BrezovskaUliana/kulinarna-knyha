import { aggregateShoppingList } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { canViewRecipe, recipeSummaryInclude, toRecipeLines } from '../models/recipe.model.js';
import { NotFoundError } from '../utils/errors.js';

const LIST_NOT_FOUND = 'Список покупок не знайдено';
const RECIPE_NOT_FOUND = 'Рецепт не знайдено';

// Поля пункту списку, які отримує клієнт
const itemSelect = {
  id: true,
  ingredientId: true,
  name: true,
  group: true,
  quantity: true,
  unit: true,
  checked: true,
  position: true,
};

// Рецепти, з яких складено список, з назвою і slug для посилань
const sourcesInclude = {
  orderBy: { recipeId: 'asc' },
  include: { recipe: { select: { title: true, slug: true } } },
};

// Що завантажувати разом зі списком для відповіді ShoppingList
const listInclude = {
  recipes: sourcesInclude,
  items: { orderBy: { position: 'asc' }, select: itemSelect },
};

// Рецепти списку у форматі API: [{ recipeId, title, slug, servings }]
function toSources(row) {
  return row.recipes.map((source) => ({
    recipeId: source.recipeId,
    title: source.recipe.title,
    slug: source.recipe.slug,
    servings: source.servings,
  }));
}

// Список покупок у форматі API (ShoppingList); пункти вже мають лише поля з itemSelect
function toShoppingList(row) {
  return {
    id: row.id,
    title: row.title,
    createdAt: row.createdAt,
    recipes: toSources(row),
    items: row.items,
  };
}

// Списки користувача, найновіші першими: без пунктів, лише скільки їх і скільки вже куплено
export async function listShoppingLists(user) {
  const rows = await prisma.shoppingList.findMany({
    where: { userId: user.id },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    include: { recipes: sourcesInclude, items: { select: { checked: true } } },
  });
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    createdAt: row.createdAt,
    recipes: toSources(row),
    itemCount: row.items.length,
    checkedCount: row.items.filter((item) => item.checked).length,
  }));
}

// Новий список з рецептів, які користувач може бачити (опубліковані, власні, адміністратору всі).
// Пункти складає aggregateShoppingList з @cookbook/shared, як і в seed: кожен рецепт
// перераховано на обрану кількість порцій, однакові інгредієнти різних рецептів сумуються.
export async function createShoppingList(input, user) {
  const rows = await prisma.recipe.findMany({
    where: { id: { in: input.recipes.map((item) => item.recipeId) } },
    include: recipeSummaryInclude,
  });
  const rowsById = new Map(rows.map((row) => [row.id, row]));
  // Чернетка живе в браузері, тож рецепт з неї міг зникнути з бази чи стати неопублікованим.
  // У details названо кожен такий рецепт за його місцем у запиті (recipes.<i>.recipeId):
  // клієнт позначає саме ці рядки чернетки, а список складається з решти.
  // Чужий неопублікований рецепт — такий самий 404, як і неіснуючий
  const missing = input.recipes.flatMap(({ recipeId }, index) => {
    const row = rowsById.get(recipeId);
    return row && canViewRecipe(row, user)
      ? []
      : [{ path: `recipes.${index}.recipeId`, message: RECIPE_NOT_FOUND }];
  });
  if (missing.length > 0) {
    throw new NotFoundError(
      missing.length === 1 ? RECIPE_NOT_FOUND : 'Рецепти не знайдено',
      missing,
    );
  }
  const entries = input.recipes.map(({ recipeId, servings }) => {
    const row = rowsById.get(recipeId);
    return { recipe: { servings: row.servings, ingredients: toRecipeLines(row) }, servings };
  });
  const items = aggregateShoppingList(entries);
  // Список разом з рецептами й пунктами створюється одним запитом: або все, або нічого
  const list = await prisma.shoppingList.create({
    data: {
      userId: user.id,
      // Дата за київським часом, як у PDF: сервер на хостингу працює в UTC
      title:
        input.title ??
        `Список покупок від ${new Date().toLocaleDateString('uk-UA', { timeZone: 'Europe/Kyiv' })}`,
      // Після перевірки схемою кожен рецепт має лише recipeId і servings
      recipes: { create: input.recipes },
      items: { create: items.map((item, i) => ({ ...item, position: i + 1 })) },
    },
    include: listInclude,
  });
  return toShoppingList(list);
}

// Список користувача з пунктами. Неіснуючий і чужий список дають однаковий 404, а не 403:
// сторонній не має змоги з’ясувати, які id списків існують.
export async function getShoppingList(id, user) {
  const list = await prisma.shoppingList.findFirst({
    where: { id, userId: user.id },
    include: listInclude,
  });
  if (!list) {
    throw new NotFoundError(LIST_NOT_FOUND);
  }
  return toShoppingList(list);
}

// Позначка «куплено». Пункт шукаємо разом зі списком і його власником,
// тож пункт з іншого списку чи чужий пункт дає 404.
export async function updateItem(listId, itemId, { checked }, user) {
  const item = await prisma.shoppingListItem.findFirst({
    where: { id: itemId, listId, list: { userId: user.id } },
    select: { id: true },
  });
  if (!item) {
    throw new NotFoundError(LIST_NOT_FOUND);
  }
  return prisma.shoppingListItem.update({
    where: { id: item.id },
    data: { checked },
    select: itemSelect,
  });
}

// Рецепти й пункти списку база видаляє сама (onDelete: Cascade у схемі)
export async function deleteShoppingList(id, user) {
  const { count } = await prisma.shoppingList.deleteMany({ where: { id, userId: user.id } });
  if (count === 0) {
    throw new NotFoundError(LIST_NOT_FOUND);
  }
}
