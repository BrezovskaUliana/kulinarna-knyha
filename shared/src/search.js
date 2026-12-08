// Пошук рецептів: нормалізація тексту, фільтри, релевантність, сортування і сторінки.
// Сервер спершу відбирає рецепти SQL-запитом, а текст порівнює вже тут: SQLite
// порівнює кирилицю з урахуванням регістру і за кодами символів.
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, RELEVANCE_WEIGHTS, SORT_CODES } from './constants.js';
import { bayesianRating, globalMeanRating } from './rating.js';

/**
 * Рецепт у тому вигляді, в якому його отримує пошук.
 * @typedef {object} SearchRecipe
 * @property {number} id
 * @property {string} title
 * @property {string} description
 * @property {string} categorySlug
 * @property {string} difficulty EASY | MEDIUM | HARD
 * @property {number} prepMinutes
 * @property {number} cookMinutes
 * @property {number} ratingAvg
 * @property {number} ratingCount
 * @property {Date | string} createdAt дата або рядок ISO
 * @property {number | null} kcalPerServing null, якщо калорійність невідома
 * @property {{ ingredientId: number, name: string }[]} ingredients
 */

/**
 * Умови пошуку. Усі поля необов’язкові: не задане поле не обмежує вибірку.
 * @typedef {object} SearchCriteria
 * @property {string} [q] текст запиту
 * @property {string} [category] slug категорії
 * @property {number[]} [include] інгредієнти, які мають бути всі
 * @property {number[]} [exclude] інгредієнти, яких не має бути жодного
 * @property {number} [maxTime] найбільший сумарний час (підготовка + готування), хв
 * @property {number} [kcalMin] найменша калорійність порції
 * @property {number} [kcalMax] найбільша калорійність порції
 * @property {string[]} [difficulty] допустимі складності (порожній список — будь-яка)
 * @property {number} [minRating] найменша середня оцінка
 * @property {string} [sort] relevance | rating | time | kcal | newest (за замовчуванням relevance)
 * @property {number} [page] номер сторінки від 1
 * @property {number} [limit] розмір сторінки (за замовчуванням 12, не більше 48)
 */

/**
 * Одна сторінка результатів пошуку.
 * @typedef {object} SearchPage
 * @property {SearchRecipe[]} items рецепти цієї сторінки
 * @property {number} total скільки рецептів пройшло фільтри
 * @property {number} page
 * @property {number} limit
 * @property {number} pages кількість сторінок
 */

// Усі варіанти апострофа: ' (U+0027), ʼ (U+02BC), ‘ (U+2018), ` (U+0060); замінюємо на ’ (U+2019)
const APOSTROPHES = /['ʼ‘`]/g;

// Слова відділяє все, що не є літерою, цифрою чи апострофом ’
const WORD_SEPARATOR = /[^\p{L}\p{N}’]+/u;

// Порівняння назв за правилами українського алфавіту (Є після Е, І після И, Ґ після Г);
// апостроф і розділові знаки не впливають на порядок
const collator = new Intl.Collator('uk', { ignorePunctuation: true });

/**
 * Приводить текст до спільного вигляду для пошуку: NFC, малі літери, один апостроф ’,
 * один пробіл між словами. Ґ лишається ґ.
 * Формула: normalize(s) = trim(lower(NFC(s))), де ' ʼ ‘ ` → ’ і кілька пробілів → один
 * @param {string | null | undefined} text
 * @returns {string}
 */
export function normalizeText(text) {
  if (text === null || text === undefined) return '';
  return String(text)
    .normalize('NFC')
    .toLocaleLowerCase('uk')
    .replace(APOSTROPHES, '’')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Розбиває запит на різні слова (без повторів).
 * Формула: T = { слова normalize(q) без ’ по краях } без порожніх і повторів
 * @param {string | null | undefined} query
 * @returns {string[]}
 */
export function toTerms(query) {
  const terms = [];
  for (const rawWord of normalizeText(query).split(WORD_SEPARATOR)) {
    // Апостроф по краях слова — це лапки (запит 'борщ'), а не частина слова
    const word = rawWord.replace(/^’+|’+$/g, '');
    if (word !== '' && !terms.includes(word)) {
      terms.push(word);
    }
  }
  return terms;
}

// Текстові поля рецепта у спільному вигляді
function searchFields(recipe) {
  return {
    title: normalizeText(recipe.title),
    description: normalizeText(recipe.description),
    ingredients: recipe.ingredients.map((line) => normalizeText(line.name)),
  };
}

// Де саме знайдено слово: у назві, серед інгредієнтів, в описі
function findTerm(fields, term) {
  return {
    title: fields.title.includes(term),
    ingredient: fields.ingredients.some((name) => name.includes(term)),
    description: fields.description.includes(term),
  };
}

/**
 * Бал релевантності рецепта: кожне слово запиту дає 3 бали за назву, 2 за інгредієнт
 * і 1 за опис (кожне поле рахується раз на слово).
 * Формула: S = Σₜ (3·[t∈назва] + 2·[t∈інгредієнти] + 1·[t∈опис])
 * @param {SearchRecipe} recipe
 * @param {string[]} terms слова запиту, отримані через toTerms
 * @returns {number}
 */
export function relevanceScore(recipe, terms) {
  if (terms.length === 0) return 0;
  const fields = searchFields(recipe);
  let score = 0;
  for (const term of terms) {
    const found = findTerm(fields, term);
    if (found.title) score += RELEVANCE_WEIGHTS.title;
    if (found.ingredient) score += RELEVANCE_WEIGHTS.ingredient;
    if (found.description) score += RELEVANCE_WEIGHTS.description;
  }
  return score;
}

// Чи задано умову (0 — теж задане значення)
function isSet(value) {
  return value !== null && value !== undefined;
}

// Сумарний час приготування, хв
function totalMinutes(recipe) {
  return recipe.prepMinutes + recipe.cookMinutes;
}

// Кожне слово запиту має знайтися хоча б в одному полі рецепта
function containsAllTerms(recipe, terms) {
  const fields = searchFields(recipe);
  for (const term of terms) {
    const found = findTerm(fields, term);
    if (!found.title && !found.ingredient && !found.description) return false;
  }
  return true;
}

// Є всі інгредієнти з include і немає жодного з exclude
function matchesIngredients(recipe, include, exclude) {
  const ids = new Set(recipe.ingredients.map((line) => line.ingredientId));
  for (const id of include) {
    if (!ids.has(id)) return false;
  }
  for (const id of exclude) {
    if (ids.has(id)) return false;
  }
  return true;
}

// Калорійність у межах [kcalMin; kcalMax]; невідома калорійність не проходить, якщо задано межу
function matchesKcal(kcal, kcalMin, kcalMax) {
  if (!isSet(kcalMin) && !isSet(kcalMax)) return true;
  if (!isSet(kcal)) return false;
  if (isSet(kcalMin) && kcal < kcalMin) return false;
  if (isSet(kcalMax) && kcal > kcalMax) return false;
  return true;
}

// Рецепт підходить, якщо виконано кожну задану умову
function matchesCriteria(recipe, criteria, terms) {
  const { category, maxTime, kcalMin, kcalMax, minRating } = criteria;
  const include = criteria.include || [];
  const exclude = criteria.exclude || [];
  const difficulty = criteria.difficulty || [];

  if (category && recipe.categorySlug !== category) return false;
  if (isSet(maxTime) && totalMinutes(recipe) > maxTime) return false;
  if (!matchesKcal(recipe.kcalPerServing, kcalMin, kcalMax)) return false;
  if (difficulty.length > 0 && !difficulty.includes(recipe.difficulty)) return false;
  if (isSet(minRating) && recipe.ratingAvg < minRating) return false;
  if (!matchesIngredients(recipe, include, exclude)) return false;
  // Текст перевіряємо останнім, бо це найдовша перевірка
  if (terms.length > 0 && !containsAllTerms(recipe, terms)) return false;
  return true;
}

/**
 * Залишає рецепти, які відповідають усім заданим умовам (між умовами — «і»).
 * Вхідний масив не змінюється.
 * Формула: F = { r ∈ рецепти | r задовольняє кожну задану умову }
 * @param {SearchRecipe[]} recipes
 * @param {SearchCriteria} [criteria]
 * @returns {SearchRecipe[]}
 */
export function filterRecipes(recipes, criteria = {}) {
  const terms = toTerms(criteria.q);
  return recipes.filter((recipe) => matchesCriteria(recipe, criteria, terms));
}

// Калорійність за зростанням; рецепти без калорійності йдуть у кінець
function compareKcal(a, b) {
  const aMissing = !isSet(a);
  const bMissing = !isSet(b);
  if (aMissing && bMissing) return 0;
  if (aMissing) return 1;
  if (bMissing) return -1;
  return a - b;
}

// Час створення в мілісекундах (createdAt буває датою або рядком)
function createdTime(recipe) {
  return new Date(recipe.createdAt).getTime();
}

// Головний ключ кожного сортування; a і b — { recipe, score, rating }
const COMPARE_BY_SORT = {
  relevance: (a, b) => b.score - a.score || b.rating - a.rating,
  rating: (a, b) => b.rating - a.rating,
  time: (a, b) => totalMinutes(a.recipe) - totalMinutes(b.recipe),
  kcal: (a, b) => compareKcal(a.recipe.kcalPerServing, b.recipe.kcalPerServing),
  newest: (a, b) => createdTime(b.recipe) - createdTime(a.recipe),
};

// Рівні рецепти впорядковуємо за назвою (український алфавіт), а потім за id
function compareTitles(a, b) {
  return collator.compare(a.title, b.title) || a.id - b.id;
}

/**
 * Повертає новий масив, відсортований за обраним ключем; рівні рецепти — за назвою, потім за id.
 * Рецепти без калорійності при сортуванні kcal ідуть у кінець.
 * Формула: relevance — S ↓, далі W ↓; rating — W ↓; time — prep + cook ↑; kcal ↑; newest ↓
 * @param {SearchRecipe[]} recipes
 * @param {string} sort код сортування; невідомий код означає relevance
 * @param {string[]} [terms] слова запиту для relevance
 * @param {number} [ratingMean] середня оцінка по сайту C
 * @returns {SearchRecipe[]}
 */
export function sortRecipes(recipes, sort, terms = [], ratingMean = globalMeanRating(recipes)) {
  const sortCode = SORT_CODES.includes(sort) ? sort : 'relevance';
  const compareByKey = COMPARE_BY_SORT[sortCode];
  // Бали й рейтинг рахуємо один раз для кожного рецепта, а не при кожному порівнянні
  const entries = recipes.map((recipe) => ({
    recipe,
    score: sortCode === 'relevance' ? relevanceScore(recipe, terms) : 0,
    rating: bayesianRating(recipe.ratingAvg, recipe.ratingCount, ratingMean),
  }));
  entries.sort((a, b) => compareByKey(a, b) || compareTitles(a.recipe, b.recipe));
  return entries.map((entry) => entry.recipe);
}

// Номер сторінки: ціле число від 1, інакше перша сторінка
function pageNumber(page) {
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

// Розмір сторінки: ціле число від 1 і не більше MAX_PAGE_SIZE, інакше розмір за замовчуванням
function pageSize(limit) {
  if (!Number.isInteger(limit) || limit < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(limit, MAX_PAGE_SIZE);
}

/**
 * Пошук рецептів: фільтри, сортування і потрібна сторінка.
 * Середнє C для рейтингу можна передати (сервер рахує його за всіма опублікованими рецептами);
 * без нього C рахується по всіх вхідних рецептах, ще до фільтрів.
 * Складність: O(n·m) для фільтрів і балів (n — кількість рецептів, m — кількість слів запиту ×
 * довжина тексту) та O(n log n) для сортування.
 * Формула: pages = ⌈total / limit⌉, сторінка page — рецепти з (page − 1)·limit до page·limit
 * @param {SearchRecipe[]} recipes
 * @param {SearchCriteria} [criteria]
 * @param {number} [ratingMean] середня оцінка по сайту C
 * @returns {SearchPage}
 */
export function searchRecipes(recipes, criteria = {}, ratingMean = globalMeanRating(recipes)) {
  const terms = toTerms(criteria.q);
  const page = pageNumber(criteria.page);
  const limit = pageSize(criteria.limit);

  const found = filterRecipes(recipes, criteria);
  const sorted = sortRecipes(found, criteria.sort, terms, ratingMean);
  const start = (page - 1) * limit;

  return {
    items: sorted.slice(start, start + limit),
    total: sorted.length,
    page,
    limit,
    pages: Math.ceil(sorted.length / limit),
  };
}
