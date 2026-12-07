import { RECIPE_STATUS, normalizeText } from '@cookbook/shared';
import { prisma } from '../models/prisma.js';
import { AppError, NotFoundError, ValidationError } from '../utils/errors.js';
import { slugify } from '../utils/slugify.js';

// Категорія разом з числом її опублікованих рецептів
const withRecipeCount = {
  _count: { select: { recipes: { where: { status: RECIPE_STATUS.PUBLISHED } } } },
};

function toJson({ _count, ...category }) {
  return { ...category, recipeCount: _count.recipes };
}

// Slug з поля slug, а якщо його немає — з назви; undefined, коли не змінюється ні назва, ні slug
function pickSlug({ name, slug }) {
  if (slug !== undefined || name === undefined) {
    return slug;
  }
  const fromName = slugify(name);
  if (fromName === '') {
    throw new ValidationError(undefined, [
      { path: 'name', message: 'З цієї назви не вийшло адреси, вкажіть slug вручну' },
    ]);
  }
  return fromName;
}

// Назву порівнюємо у JS через normalizeText: SQLite не розрізняє регістр лише в латиниці
function assertFree(categories, { name, slug }, exceptId) {
  const wanted = name === undefined ? undefined : normalizeText(name);
  const taken = categories.some(
    (category) =>
      category.id !== exceptId &&
      (normalizeText(category.name) === wanted || category.slug === slug),
  );
  if (taken) {
    throw new AppError(409, 'NAME_TAKEN', 'Категорія з такою назвою або адресою вже існує');
  }
}

async function getCategory(id) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw new NotFoundError('Категорію не знайдено');
  }
  return category;
}

export async function listCategories() {
  const categories = await prisma.category.findMany({
    include: withRecipeCount,
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });
  return categories.map(toJson);
}

export async function createCategory(input) {
  const slug = pickSlug(input);
  const categories = await prisma.category.findMany();
  assertFree(categories, { name: input.name, slug });
  // Нова категорія йде в кінець списку
  const lastOrder = Math.max(0, ...categories.map((category) => category.sortOrder));
  const created = await prisma.category.create({
    data: {
      name: input.name,
      slug,
      description: input.description ?? null,
      sortOrder: input.sortOrder ?? lastOrder + 1,
    },
    include: withRecipeCount,
  });
  return toJson(created);
}

export async function updateCategory(id, input) {
  await getCategory(id);
  const slug = pickSlug(input);
  assertFree(await prisma.category.findMany(), { name: input.name, slug }, id);
  // undefined у data означає «не змінювати», null в описі очищає його
  const updated = await prisma.category.update({
    where: { id },
    data: { ...input, slug },
    include: withRecipeCount,
  });
  return toJson(updated);
}

export async function deleteCategory(id) {
  await getCategory(id);
  if ((await prisma.recipe.count({ where: { categoryId: id } })) > 0) {
    throw new AppError(409, 'CATEGORY_IN_USE', 'У категорії є рецепти, тому її не можна видалити');
  }
  await prisma.category.delete({ where: { id } });
}
