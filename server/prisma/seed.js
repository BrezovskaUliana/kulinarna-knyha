// Початкове наповнення бази демонстраційними даними з папки prisma/seed-data.
//   node prisma/seed.js             – повне перезаповнення: усі дані видаляються й додаються знову
//   node prisma/seed.js --if-empty  – дані додаються лише в порожню базу (так робить npm run build)
// Спершу всі файли читаються й перевіряються; якщо є хоч одна помилка, база не змінюється.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { env } from '../src/config/env.js';
import { prisma } from '../src/models/prisma.js';

const serverDir = fileURLToPath(new URL('..', import.meta.url));
const dataDir = fileURLToPath(new URL('./seed-data/', import.meta.url));
const uploadDir = env.uploadDir ?? path.resolve(serverDir, process.env.UPLOAD_DIR ?? 'uploads');
const seedImageDir = path.join(uploadDir, 'seed');

// Коди одиниць і груп продуктів, ті самі, що в застосунку.
// base – базова одиниця для списку покупок, factor – скільки базових одиниць в одній
const UNITS = {
  g: { base: 'g', factor: 1 },
  kg: { base: 'g', factor: 1000 },
  pinch: { base: 'g', factor: 0.5 },
  ml: { base: 'ml', factor: 1 },
  l: { base: 'ml', factor: 1000 },
  tsp: { base: 'ml', factor: 5 },
  tbsp: { base: 'ml', factor: 15 },
  cup: { base: 'ml', factor: 250 },
  pcs: { base: 'pcs', factor: 1 },
  to_taste: { base: null, factor: null },
};
const PRODUCT_GROUPS = [
  'vegetables',
  'fruits',
  'meat',
  'fish',
  'dairy_eggs',
  'grains_flour',
  'pasta',
  'bread',
  'grocery',
  'oils_fats',
  'spices',
  'sauces',
  'nuts_seeds',
  'drinks',
  'other',
];
const UNIT_KINDS = ['MASS', 'VOLUME', 'PIECE'];
const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];
const SEED_STATUSES = ['PUBLISHED', 'PENDING'];
const ROLES = ['USER', 'ADMIN'];
const DEFAULT_AUTHOR = 'admin@example.com';
const BCRYPT_COST = 10;

// Фіксовані дати, щоб сортування «найновіші» мало сенс і кожне перезаповнення давало те саме
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const USERS_START = Date.UTC(2026, 7, 20, 9, 0); // 20 серпня
const PUBLISHED_START = Date.UTC(2026, 8, 1, 9, 0); // 1 вересня
const PUBLISHED_DAYS = 85; // останній опублікований рецепт – 25 листопада
const PENDING_START = Date.UTC(2026, 11, 1, 17, 30); // 1 грудня, далі по одному на день
const LISTS_START = Date.UTC(2026, 11, 4, 18, 0); // 4 грудня

const errors = [];

// Додає помилку у вигляді «Seed: файл › рецепт › рядок: що не так»
function report(where, message) {
  errors.push(`Seed: ${where.join(' › ')}: ${message}`);
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isInt = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const statusOf = (recipe) => recipe.status ?? 'PUBLISHED';
const authorOf = (recipe) => recipe.author ?? DEFAULT_AUTHOR;

// ---------- Читання файлів ----------

function readJson(file) {
  try {
    return JSON.parse(readFileSync(path.join(dataDir, file), 'utf8'));
  } catch (error) {
    report([file], `не вдалося прочитати файл (${error.message})`);
    return null;
  }
}

function readList(file) {
  const data = readJson(file);
  if (data === null) return [];
  if (!Array.isArray(data)) {
    report([file], 'очікується масив записів');
    return [];
  }
  return data;
}

// Файли рецептів читаються в порядку категорій, тому id рецептів ідуть як у переліку страв
function readRecipes(categories) {
  const fileNames = readdirSync(path.join(dataDir, 'recipes')).filter((name) =>
    name.endsWith('.json'),
  );
  const orderOf = (name) => {
    const index = categories.findIndex((category) => `${category.slug}.json` === name);
    return index === -1 ? categories.length : index;
  };
  fileNames.sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b));

  const recipes = [];
  fileNames.forEach((name, fileIndex) => {
    const file = `recipes/${name}`;
    readList(file).forEach((recipe, i) => {
      recipes.push({ ...recipe, file, fileIndex, positionInFile: i + 1 });
    });
  });
  return recipes;
}

function loadSeedData() {
  const categories = readList('categories.json');
  const activity = readJson('activity.json') ?? {};
  return {
    categories,
    ingredients: readList('ingredients.json'),
    users: readList('users.json'),
    recipes: readRecipes(categories),
    photos: readList('photos.json'),
    favorites: activityList(activity, 'favorites'),
    ratings: activityList(activity, 'ratings'),
    shoppingLists: activityList(activity, 'shoppingLists'),
  };
}

function activityList(activity, key) {
  const list = activity[key] ?? [];
  if (!Array.isArray(list)) {
    report(['activity.json', key], 'очікується масив записів');
    return [];
  }
  return list;
}

// ---------- Перевірка даних ----------

function validateCategories(categories) {
  const names = new Set();
  const slugs = new Set();
  categories.forEach((category, i) => {
    const where = ['categories.json', `запис ${i + 1} «${category.name}»`];
    if (!isText(category.name)) report(where, 'немає назви');
    else if (names.has(category.name)) report(where, 'назва повторюється');
    if (!isText(category.slug)) report(where, 'немає slug');
    else if (slugs.has(category.slug)) report(where, `slug «${category.slug}» повторюється`);
    if (!Number.isInteger(category.sortOrder)) report(where, 'sortOrder має бути цілим числом');
    names.add(category.name);
    slugs.add(category.slug);
  });
}

function validateIngredients(ingredients) {
  const names = new Set();
  ingredients.forEach((item, i) => {
    const where = ['ingredients.json', `запис ${i + 1} «${item.name}»`];
    if (!isText(item.name)) report(where, 'немає назви');
    else if (names.has(item.name)) report(where, 'назва повторюється');
    names.add(item.name);
    if (!PRODUCT_GROUPS.includes(item.group)) report(where, `невідома група «${item.group}»`);
    if (!UNIT_KINDS.includes(item.unitKind)) report(where, `невідомий unitKind «${item.unitKind}»`);
    for (const field of ['kcal', 'protein', 'fat', 'carbs']) {
      if (!(typeof item[field] === 'number' && item[field] >= 0)) {
        report(where, `${field} має бути числом ≥ 0`);
      }
    }
    for (const field of ['densityGPerMl', 'gramsPerPiece']) {
      if (item[field] !== null && !(typeof item[field] === 'number' && item[field] > 0)) {
        report(where, `${field} має бути додатним числом або null`);
      }
    }
    if (item.fdcId !== null && !Number.isInteger(item.fdcId)) {
      report(where, 'fdcId має бути цілим числом або null');
    }
  });
}

function validateUsers(users) {
  const emails = new Set();
  users.forEach((user, i) => {
    const where = ['users.json', `запис ${i + 1} «${user.email}»`];
    if (typeof user.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      report(where, 'некоректна адреса email');
    } else if (emails.has(user.email)) report(where, 'email повторюється');
    emails.add(user.email);
    if (!isText(user.name)) report(where, 'немає імені');
    if (!ROLES.includes(user.role)) report(where, `невідома роль «${user.role}»`);
    // Те саме правило, що й під час реєстрації: щонайменше 8 символів, літера й цифра
    const password = user.password;
    const isStrong =
      typeof password === 'string' &&
      password.length >= 8 &&
      /\p{L}/u.test(password) &&
      /\d/.test(password);
    if (!isStrong)
      report(where, 'пароль має містити щонайменше 8 символів, серед них літеру й цифру');
  });
}

function validateRecipeLines(recipe, where, refs) {
  if (!Array.isArray(recipe.steps) || recipe.steps.length === 0) {
    report(where, 'потрібен хоча б один крок');
  } else {
    recipe.steps.forEach((text, i) => {
      if (!isText(text)) report([...where, `крок ${i + 1}`], 'порожній текст кроку');
    });
  }

  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
    report(where, 'потрібен хоча б один інгредієнт');
    return;
  }
  recipe.ingredients.forEach((line, i) => {
    const at = [...where, `інгредієнт ${i + 1} «${line.name}»`];
    if (!refs.ingredientNames.has(line.name)) report(at, 'немає в довіднику інгредієнтів');
    if (!Object.hasOwn(UNITS, line.unit)) {
      report(at, `невідома одиниця «${line.unit}»`);
    } else if (line.unit === 'to_taste') {
      if (line.quantity !== null) report(at, 'для «за смаком» кількість має бути null');
    } else if (!(typeof line.quantity === 'number' && line.quantity > 0)) {
      report(at, 'кількість має бути додатним числом (null лише для to_taste)');
    }
    if (line.note !== undefined && typeof line.note !== 'string') {
      report(at, 'примітка має бути рядком');
    }
  });
}

function validateRecipes(recipes, refs) {
  const fileOfSlug = new Map();
  for (const recipe of recipes) {
    const where = [recipe.file, recipe.slug ?? `запис ${recipe.positionInFile}`];
    if (typeof recipe.slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(recipe.slug)) {
      report(where, 'slug має складатися з малих латинських літер, цифр і дефісів');
    } else if (fileOfSlug.has(recipe.slug)) {
      report(where, `slug повторюється (уже є в ${fileOfSlug.get(recipe.slug)})`);
    } else {
      fileOfSlug.set(recipe.slug, recipe.file);
    }
    if (!isText(recipe.title)) report(where, 'немає назви');
    if (typeof recipe.description !== 'string') report(where, 'немає опису');
    if (!refs.categorySlugs.has(recipe.category)) {
      report([...where, `категорія «${recipe.category}»`], 'немає в categories.json');
    }
    if (!refs.users.has(authorOf(recipe))) {
      report([...where, `автор «${authorOf(recipe)}»`], 'немає в users.json');
    }
    if (!SEED_STATUSES.includes(statusOf(recipe))) {
      report(where, `статус «${recipe.status}» не підходить (PUBLISHED або PENDING)`);
    }
    if (!DIFFICULTIES.includes(recipe.difficulty)) {
      report(where, `невідома складність «${recipe.difficulty}»`);
    }
    if (!isInt(recipe.servings, 1, 50)) report(where, 'servings має бути цілим числом 1–50');
    for (const field of ['prepMinutes', 'cookMinutes']) {
      if (!isInt(recipe[field], 0, 1440)) report(where, `${field} має бути цілим числом 0–1440`);
    }
    validateRecipeLines(recipe, where, refs);
  }
}

function validatePhotos(photos, refs) {
  const slugs = new Set();
  photos.forEach((photo, i) => {
    const where = ['photos.json', `запис ${i + 1} «${photo.slug}»`];
    if (!refs.recipes.has(photo.slug)) report(where, 'немає рецепта з таким slug');
    else if (slugs.has(photo.slug)) report(where, 'для цього рецепта фото вже є');
    slugs.add(photo.slug);
    const isPlainName = typeof photo.file === 'string' && path.basename(photo.file) === photo.file;
    if (!isPlainName || !existsSync(path.join(dataDir, 'images', photo.file))) {
      report(where, `файл images/${photo.file} не знайдено`);
    }
    if (!isText(photo.credit)) report(where, 'немає підпису credit');
  });
}

// Перевіряє користувача й рецепт у записі активності; повертає рецепт, якщо він є
function findActivityRecipe(entry, where, refs) {
  if (!refs.users.has(entry.user)) report(where, `користувача «${entry.user}» немає в users.json`);
  const recipe = refs.recipes.get(entry.recipe);
  if (!recipe) report(where, `рецепта «${entry.recipe}» немає`);
  return recipe;
}

function validateActivity({ favorites, ratings, shoppingLists }, refs) {
  const favoriteKeys = new Set();
  favorites.forEach((favorite, i) => {
    const where = [
      'activity.json',
      'favorites',
      `запис ${i + 1} (${favorite.user}, ${favorite.recipe})`,
    ];
    const recipe = findActivityRecipe(favorite, where, refs);
    if (recipe && statusOf(recipe) !== 'PUBLISHED') {
      report(where, 'в обране можна додати лише опублікований рецепт');
    }
    const key = `${favorite.user} ${favorite.recipe}`;
    if (favoriteKeys.has(key)) report(where, 'цей рецепт уже є в обраному цього користувача');
    favoriteKeys.add(key);
  });

  const ratingKeys = new Set();
  ratings.forEach((rating, i) => {
    const where = ['activity.json', 'ratings', `запис ${i + 1} (${rating.user}, ${rating.recipe})`];
    const recipe = findActivityRecipe(rating, where, refs);
    if (recipe && statusOf(recipe) !== 'PUBLISHED') {
      report(where, 'оцінювати можна лише опубліковані рецепти');
    }
    if (recipe && authorOf(recipe) === rating.user) {
      report(where, 'автор не може оцінювати власний рецепт');
    }
    if (!isInt(rating.value, 1, 5)) report(where, 'оцінка має бути цілим числом 1–5');
    if (rating.comment !== undefined && !isText(rating.comment)) {
      report(where, 'коментар має бути непорожнім рядком');
    }
    const key = `${rating.user} ${rating.recipe}`;
    if (ratingKeys.has(key)) report(where, 'цей користувач уже оцінив цей рецепт');
    ratingKeys.add(key);
  });

  shoppingLists.forEach((list, i) => {
    const where = ['activity.json', 'shoppingLists', `запис ${i + 1} «${list.title}»`];
    if (!refs.users.has(list.user)) report(where, `користувача «${list.user}» немає в users.json`);
    if (!isText(list.title)) report(where, 'немає назви списку');
    if (!Array.isArray(list.recipes) || list.recipes.length === 0) {
      report(where, 'потрібен хоча б один рецепт');
      return;
    }
    const slugs = new Set();
    list.recipes.forEach((item, j) => {
      const at = [...where, `рецепт ${j + 1} «${item.recipe}»`];
      if (!refs.recipes.has(item.recipe)) report(at, 'немає такого рецепта');
      if (slugs.has(item.recipe)) report(at, 'рецепт уже є в цьому списку');
      slugs.add(item.recipe);
      if (!isInt(item.servings, 1, 50)) report(at, 'кількість порцій має бути цілим числом 1–50');
    });
  });
}

function validateSeedData(data) {
  validateCategories(data.categories);
  validateIngredients(data.ingredients);
  validateUsers(data.users);
  const refs = {
    categorySlugs: new Set(data.categories.map((category) => category.slug)),
    ingredientNames: new Set(data.ingredients.map((item) => item.name)),
    users: new Set(data.users.map((user) => user.email)),
    recipes: new Map(data.recipes.map((recipe) => [recipe.slug, recipe])),
  };
  validateRecipes(data.recipes, refs);
  validatePhotos(data.photos, refs);
  validateActivity(data, refs);
}

// ---------- Дати ----------

// Опубліковані рецепти чергуються за категоріями (перший рецепт кожної категорії, потім другий…),
// тож серед найновіших – різні страви. Рецепти на модерації – останні.
function recipeDates(recipes) {
  const dates = new Map();
  const published = recipes
    .filter((recipe) => statusOf(recipe) === 'PUBLISHED')
    .sort((a, b) => a.positionInFile - b.positionInFile || a.fileIndex - b.fileIndex);
  published.forEach((recipe, i) => {
    const day =
      published.length > 1 ? Math.round((i * PUBLISHED_DAYS) / (published.length - 1)) : 0;
    dates.set(recipe.slug, new Date(PUBLISHED_START + day * DAY + (i % 8) * HOUR));
  });
  recipes
    .filter((recipe) => statusOf(recipe) === 'PENDING')
    .forEach((recipe, i) => dates.set(recipe.slug, new Date(PENDING_START + i * DAY)));
  return dates;
}

// k-та оцінка чи додавання в обране з’являється через k + 1 днів після публікації рецепта
function activityDate(recipeDate, k, hours) {
  return new Date(recipeDate.getTime() + (k + 1) * DAY + hours * HOUR);
}

// ---------- Список покупок ----------

// Округлення з кроком, що залежить від одиниці; додатна кількість ніколи не округлюється до нуля
function roundForUnit(quantity, unit) {
  let step;
  if (unit === 'kg' || unit === 'l') step = 0.05;
  else if (unit === 'pcs') step = quantity < 3 ? 0.5 : 1;
  else if (quantity < 10) step = 1;
  else if (quantity < 100) step = 5;
  else step = 10;
  const rounded = Math.max(Math.round(quantity / step) * step, step);
  return Number(rounded.toFixed(2));
}

// Округлює, а 1000 г і більше показує в кілограмах, 1000 мл і більше – у літрах
function normalizeAndRound(quantity, unit) {
  const rounded = roundForUnit(quantity, unit);
  if (unit === 'g' && rounded >= 1000) {
    return { quantity: roundForUnit(rounded / 1000, 'kg'), unit: 'kg' };
  }
  if (unit === 'ml' && rounded >= 1000) {
    return { quantity: roundForUnit(rounded / 1000, 'l'), unit: 'l' };
  }
  return { quantity: rounded, unit };
}

// Якщо інгредієнт є і в грамах, і в мілілітрах чи штуках, переводимо в грами все, що можна:
// мілілітри через густину, штуки через вагу однієї штуки. Решта лишається окремими пунктами.
function foldIntoGrams(total, ingredient) {
  if (total.g === null) return;
  if (total.ml !== null && ingredient.densityGPerMl) {
    total.g += total.ml * ingredient.densityGPerMl;
    total.ml = null;
  }
  if (total.pcs !== null && ingredient.gramsPerPiece) {
    total.g += total.pcs * ingredient.gramsPerPiece;
    total.pcs = null;
  }
}

// Пункти списку з рецептів [{ recipe, servings }]: кількості масштабуються на потрібні порції,
// сумуються в базових одиницях для кожного інгредієнта й сортуються за групами продуктів і назвою
function buildShoppingItems(selection, ingredientsByName) {
  const totals = new Map();
  for (const { recipe, servings } of selection) {
    const scale = servings / recipe.servings;
    for (const line of recipe.ingredients) {
      if (!totals.has(line.name))
        totals.set(line.name, { g: null, ml: null, pcs: null, toTaste: false });
      const total = totals.get(line.name);
      if (line.unit === 'to_taste') {
        total.toTaste = true;
        continue;
      }
      const { base, factor } = UNITS[line.unit];
      total[base] = (total[base] ?? 0) + line.quantity * scale * factor;
    }
  }

  const items = [];
  for (const [name, total] of totals) {
    const ingredient = ingredientsByName.get(name);
    foldIntoGrams(total, ingredient);
    for (const base of ['g', 'ml', 'pcs']) {
      if (total[base] !== null) items.push({ ingredient, ...normalizeAndRound(total[base], base) });
    }
    // «За смаком» потрапляє в список лише тоді, коли кількості для інгредієнта немає ніде
    const hasQuantity = total.g !== null || total.ml !== null || total.pcs !== null;
    if (total.toTaste && !hasQuantity) items.push({ ingredient, quantity: null, unit: 'to_taste' });
  }

  const collator = new Intl.Collator('uk');
  const groupIndex = (item) => PRODUCT_GROUPS.indexOf(item.ingredient.group);
  items.sort(
    (a, b) =>
      groupIndex(a) - groupIndex(b) || collator.compare(a.ingredient.name, b.ingredient.name),
  );
  return items.map((item, i) => ({
    ingredientId: item.ingredient.id,
    name: item.ingredient.name,
    group: item.ingredient.group,
    quantity: item.quantity,
    unit: item.unit,
    checked: false,
    position: i + 1,
  }));
}

// ---------- Запис у базу ----------

// Видаляє всі рядки: спершу таблиці, що посилаються на інші, потім ті, на які посилаються
async function clearDatabase(tx) {
  await tx.shoppingListItem.deleteMany();
  await tx.shoppingListRecipe.deleteMany();
  await tx.shoppingList.deleteMany();
  await tx.favorite.deleteMany();
  await tx.rating.deleteMany();
  await tx.recipeIngredient.deleteMany();
  await tx.recipeStep.deleteMany();
  await tx.recipe.deleteMany();
  await tx.ingredient.deleteMany();
  await tx.category.deleteMany();
  await tx.user.deleteMany();
  // Лічильники автоінкременту SQLite знову починаються з 1, тож id не змінюються між перезаповненнями
  await tx.$executeRaw`DELETE FROM sqlite_sequence`;
}

async function insertUsers(tx, users, passwordHashes) {
  const userIds = new Map();
  for (const [i, user] of users.entries()) {
    const date = new Date(USERS_START + i * DAY);
    const created = await tx.user.create({
      data: {
        email: user.email,
        passwordHash: passwordHashes[i],
        name: user.name,
        role: user.role,
        createdAt: date,
        updatedAt: date,
      },
    });
    userIds.set(user.email, created.id);
  }
  return userIds;
}

async function insertCategories(tx, categories) {
  const categoryIds = new Map();
  for (const category of categories) {
    const created = await tx.category.create({
      data: {
        name: category.name,
        slug: category.slug,
        description: category.description ?? null,
        sortOrder: category.sortOrder,
      },
    });
    categoryIds.set(category.slug, created.id);
  }
  return categoryIds;
}

async function insertIngredients(tx, ingredients) {
  await tx.ingredient.createMany({
    data: ingredients.map((item) => ({
      name: item.name,
      group: item.group,
      unitKind: item.unitKind,
      kcal: item.kcal,
      protein: item.protein,
      fat: item.fat,
      carbs: item.carbs,
      densityGPerMl: item.densityGPerMl,
      gramsPerPiece: item.gramsPerPiece,
      fdcId: item.fdcId,
    })),
  });
  const rows = await tx.ingredient.findMany();
  return new Map(rows.map((row) => [row.name, row]));
}

async function insertRecipes(tx, data, ids) {
  const photoBySlug = new Map(data.photos.map((photo) => [photo.slug, photo]));
  const dates = recipeDates(data.recipes);
  const recipeRows = new Map();
  for (const recipe of data.recipes) {
    const photo = photoBySlug.get(recipe.slug);
    const date = dates.get(recipe.slug);
    const created = await tx.recipe.create({
      data: {
        title: recipe.title,
        slug: recipe.slug,
        description: recipe.description,
        servings: recipe.servings,
        prepMinutes: recipe.prepMinutes,
        cookMinutes: recipe.cookMinutes,
        difficulty: recipe.difficulty,
        imageUrl: photo ? `/uploads/seed/${recipe.slug}.jpg` : null,
        imageCredit: photo ? photo.credit : null,
        status: statusOf(recipe),
        authorId: ids.users.get(authorOf(recipe)),
        categoryId: ids.categories.get(recipe.category),
        createdAt: date,
        updatedAt: date,
        steps: { create: recipe.steps.map((text, i) => ({ position: i + 1, text })) },
        ingredients: {
          create: recipe.ingredients.map((line, i) => ({
            ingredientId: ids.ingredients.get(line.name).id,
            quantity: line.quantity,
            unit: line.unit,
            note: line.note ?? null,
            position: i + 1,
          })),
        },
      },
    });
    recipeRows.set(recipe.slug, created);
  }
  return recipeRows;
}

async function insertRatings(tx, ratings, ids) {
  const countByRecipe = new Map();
  const rows = ratings.map((rating) => {
    const recipe = ids.recipes.get(rating.recipe);
    const k = countByRecipe.get(rating.recipe) ?? 0;
    countByRecipe.set(rating.recipe, k + 1);
    const date = activityDate(recipe.createdAt, k, 3);
    return {
      userId: ids.users.get(rating.user),
      recipeId: recipe.id,
      value: rating.value,
      comment: rating.comment ?? null,
      createdAt: date,
      updatedAt: date,
    };
  });
  await tx.rating.createMany({ data: rows });

  // Середня оцінка й кількість оцінок рахуються з щойно доданих рядків Rating
  const stats = await tx.rating.groupBy({
    by: ['recipeId'],
    _avg: { value: true },
    _count: { _all: true },
  });
  const createdAtById = new Map([...ids.recipes.values()].map((row) => [row.id, row.createdAt]));
  for (const row of stats) {
    await tx.recipe.update({
      where: { id: row.recipeId },
      // updatedAt лишається датою публікації, оновлення оцінок його не змінює
      data: {
        ratingAvg: row._avg.value,
        ratingCount: row._count._all,
        updatedAt: createdAtById.get(row.recipeId),
      },
    });
  }
  return rows.length;
}

async function insertFavorites(tx, favorites, ids) {
  const countByRecipe = new Map();
  const rows = favorites.map((favorite) => {
    const recipe = ids.recipes.get(favorite.recipe);
    const k = countByRecipe.get(favorite.recipe) ?? 0;
    countByRecipe.set(favorite.recipe, k + 1);
    return {
      userId: ids.users.get(favorite.user),
      recipeId: recipe.id,
      createdAt: activityDate(recipe.createdAt, k, 6),
    };
  });
  await tx.favorite.createMany({ data: rows });
  return rows.length;
}

async function insertShoppingLists(tx, data, ids) {
  const recipesBySlug = new Map(data.recipes.map((recipe) => [recipe.slug, recipe]));
  let itemCount = 0;
  for (const [i, list] of data.shoppingLists.entries()) {
    const selection = list.recipes.map((item) => ({
      recipe: recipesBySlug.get(item.recipe),
      servings: item.servings,
    }));
    const items = buildShoppingItems(selection, ids.ingredients);
    await tx.shoppingList.create({
      data: {
        userId: ids.users.get(list.user),
        title: list.title,
        createdAt: new Date(LISTS_START + i * HOUR),
        recipes: {
          create: list.recipes.map((item) => ({
            recipeId: ids.recipes.get(item.recipe).id,
            servings: item.servings,
          })),
        },
        items: { create: items },
      },
    });
    itemCount += items.length;
  }
  return itemCount;
}

async function insertSeedData(tx, data, passwordHashes) {
  const ids = {};
  ids.users = await insertUsers(tx, data.users, passwordHashes);
  ids.categories = await insertCategories(tx, data.categories);
  ids.ingredients = await insertIngredients(tx, data.ingredients);
  ids.recipes = await insertRecipes(tx, data, ids);
  return {
    ratings: await insertRatings(tx, data.ratings, ids),
    favorites: await insertFavorites(tx, data.favorites, ids),
    shoppingItems: await insertShoppingLists(tx, data, ids),
  };
}

// Копіює фото рецептів у <uploadDir>/seed; інші завантажені файли не чіпає
function copyImages(photos, clearFirst) {
  if (clearFirst) rmSync(seedImageDir, { recursive: true, force: true });
  mkdirSync(seedImageDir, { recursive: true });
  for (const photo of photos) {
    copyFileSync(
      path.join(dataDir, 'images', photo.file),
      path.join(seedImageDir, `${photo.slug}.jpg`),
    );
  }
  return photos.length;
}

function countsLine(data, inserted, imagesCopied) {
  const published = data.recipes.filter((recipe) => statusOf(recipe) === 'PUBLISHED').length;
  const steps = data.recipes.reduce((sum, recipe) => sum + recipe.steps.length, 0);
  const lines = data.recipes.reduce((sum, recipe) => sum + recipe.ingredients.length, 0);
  return [
    `категорій ${data.categories.length}`,
    `інгредієнтів ${data.ingredients.length}`,
    `користувачів ${data.users.length}`,
    `рецептів ${data.recipes.length} (опублікованих ${published}, на модерації ${data.recipes.length - published})`,
    `кроків ${steps}`,
    `рядків інгредієнтів ${lines}`,
    `оцінок ${inserted.ratings}`,
    `в обраному ${inserted.favorites}`,
    `списків покупок ${data.shoppingLists.length}`,
    `пунктів у списках ${inserted.shoppingItems}`,
    `зображень скопійовано ${imagesCopied}`,
  ].join(', ');
}

async function main() {
  const ifEmpty = process.argv.includes('--if-empty');
  const data = loadSeedData();
  validateSeedData(data);
  if (errors.length > 0) {
    for (const message of errors) console.error(message);
    console.error(`Seed: помилок у даних: ${errors.length}, базу не змінено`);
    process.exitCode = 1;
    return;
  }

  if (ifEmpty) {
    const userCount = await prisma.user.count();
    if (userCount > 0) {
      console.log(`Seed: у базі вже є дані (користувачів: ${userCount}), наповнення пропущено`);
      return;
    }
  }

  const passwordHashes = await Promise.all(
    data.users.map((user) => bcrypt.hash(user.password, BCRYPT_COST)),
  );
  const imagesCopied = copyImages(data.photos, !ifEmpty);
  // Усі зміни в базі – одна транзакція: за будь-якої помилки база лишається як була
  const inserted = await prisma.$transaction(
    async (tx) => {
      if (!ifEmpty) await clearDatabase(tx);
      return insertSeedData(tx, data, passwordHashes);
    },
    { timeout: 60_000 },
  );
  const mode = ifEmpty ? 'порожню базу заповнено' : 'базу очищено й заповнено заново';
  console.log(`Seed: ${mode}: ${countsLine(data, inserted, imagesCopied)}`);
}

main()
  .catch((error) => {
    console.error(`Seed: не вдалося заповнити базу: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
