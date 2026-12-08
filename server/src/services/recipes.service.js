import { RECIPE_STATUS, ROLES } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { canEditRecipe, canViewRecipe } from '../models/recipe.model.js';
import { ForbiddenError, NotFoundError, ValidationError } from '../utils/errors.js';
import { slugify } from '../utils/slugify.js';
import { removeUploadedImage } from './uploads.service.js';

// Що отримує клієнт після створення чи зміни рецепта
const resultSelect = { id: true, slug: true, status: true };

// Категорія і всі продукти з рецепта мають бути в довіднику. Відповідь — 422 з полями
// форми, як у помилках перевірки, щоб клієнт показав їх біля потрібних полів.
async function assertReferencesExist({ categoryId, ingredients }) {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  const found = await prisma.ingredient.findMany({
    where: { id: { in: ingredients.map((line) => line.ingredientId) } },
    select: { id: true },
  });
  const knownIds = new Set(found.map((ingredient) => ingredient.id));

  const details = [];
  if (!category) {
    details.push({ path: 'categoryId', message: 'Категорію не знайдено' });
  }
  ingredients.forEach((line, index) => {
    if (!knownIds.has(line.ingredientId)) {
      details.push({
        path: `ingredients.${index}.ingredientId`,
        message: 'Інгредієнта немає в довіднику',
      });
    }
  });
  if (details.length > 0) {
    throw new ValidationError(undefined, details);
  }
}

// Адреси /recipes/new і /recipes/what-to-cook уже зайняті сторінкою і маршрутом, а slug лише
// з цифр GET /recipes/:idOrSlug прочитав би як id. Тому такий slug вважається зайнятим
// і теж отримує номер: new-2, 2024-2.
const RESERVED_SLUGS = ['new', 'what-to-cook'];

// Slug з назви. Якщо такий уже є, додається найменший вільний номер: borshch-2, borshch-3…
async function createUniqueSlug(title) {
  const base = slugify(title) || 'recipe';
  const similar = await prisma.recipe.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  const taken = new Set(similar.map((recipe) => recipe.slug));
  if (RESERVED_SLUGS.includes(base) || /^\d+$/.test(base)) {
    taken.add(base);
  }
  if (!taken.has(base)) {
    return base;
  }
  let number = 2;
  while (taken.has(`${base}-${number}`)) {
    number += 1;
  }
  return `${base}-${number}`;
}

// Поля рецепта з форми. Кроки й рядки інгредієнтів зберігаються в порядку форми, позиції з 1.
function recipeData(input) {
  return {
    title: input.title,
    description: input.description,
    servings: input.servings,
    prepMinutes: input.prepMinutes,
    cookMinutes: input.cookMinutes,
    difficulty: input.difficulty,
    categoryId: input.categoryId,
    imageUrl: input.imageUrl ?? null,
  };
}

function stepsData(steps) {
  return steps.map((step, index) => ({ position: index + 1, text: step.text }));
}

function ingredientsData(ingredients) {
  return ingredients.map((line, index) => ({
    ingredientId: line.ingredientId,
    quantity: line.quantity,
    unit: line.unit,
    note: line.note ?? null,
    position: index + 1,
  }));
}

// Рецепт, який змінює чи видаляє user: це може лише автор або адміністратор.
// Чужий неопублікований рецепт дає 404, як і неіснуючий (так само, як сторінка рецепта):
// відповідь 403 видала б, що рецепт з таким id існує. На чужий опублікований — 403.
async function getEditableRecipe(id, user) {
  const recipe = await prisma.recipe.findUnique({
    where: { id },
    select: { authorId: true, status: true, imageUrl: true },
  });
  if (!recipe || !canViewRecipe(recipe, user)) {
    throw new NotFoundError('Рецепт не знайдено');
  }
  if (!canEditRecipe(recipe, user)) {
    throw new ForbiddenError('Цю дію може виконати лише автор рецепта або адміністратор');
  }
  return recipe;
}

// Рецепт користувача спершу проходить модерацію, рецепт адміністратора публікується одразу.
// Рецепт з кроками й інгредієнтами створюється одним запитом: або все, або нічого.
export async function createRecipe(input, user) {
  await assertReferencesExist(input);
  return prisma.recipe.create({
    data: {
      ...recipeData(input),
      slug: await createUniqueSlug(input.title),
      status: user.role === ROLES.ADMIN ? RECIPE_STATUS.PUBLISHED : RECIPE_STATUS.PENDING,
      authorId: user.id,
      steps: { create: stepsData(input.steps) },
      ingredients: { create: ingredientsData(input.ingredients) },
    },
    select: resultSelect,
  });
}

// Повна заміна рецепта одним запитом: старі кроки й інгредієнти видаляються, нові
// створюються, і все це або виконується повністю, або не виконується зовсім.
// Slug не змінюється, щоб не ламати вже збережені посилання на рецепт.
export async function updateRecipe(id, input, user) {
  const recipe = await getEditableRecipe(id, user);
  await assertReferencesExist(input);
  const data = {
    ...recipeData(input),
    steps: { deleteMany: {}, create: stepsData(input.steps) },
    ingredients: { deleteMany: {}, create: ingredientsData(input.ingredients) },
  };
  // Зміни автора знову йдуть на модерацію, а стара причина відхилення вже не стосується
  // нової версії. Адміністратор зберігає і статус, і причину.
  if (user.role !== ROLES.ADMIN) {
    data.status = RECIPE_STATUS.PENDING;
    data.rejectReason = null;
  }
  // Підпис джерела фото належав старому зображенню
  const imageChanged = data.imageUrl !== recipe.imageUrl;
  if (imageChanged) {
    data.imageCredit = null;
  }
  const updated = await prisma.recipe.update({ where: { id }, data, select: resultSelect });
  if (imageChanged) {
    await removeUploadedImage(recipe.imageUrl);
  }
  return updated;
}

// Оцінки, обране і зв’язки зі списками покупок видаляє сама база (onDelete: Cascade)
export async function deleteRecipe(id, user) {
  const recipe = await getEditableRecipe(id, user);
  await prisma.recipe.delete({ where: { id } });
  await removeUploadedImage(recipe.imageUrl);
}
