import { z } from 'zod';
import {
  DEFAULT_MIN_COVERAGE,
  DEFAULT_PAGE_SIZE,
  DIFFICULTY,
  MAX_PAGE_SIZE,
  SORT_CODES,
} from '../constants.js';
import { id, intInRange, isBlank, numberInRange, slug } from './common.js';

// Параметри рядка запиту приходять рядками; повторений ключ (?a=1&a=2) дає масив рядків.

const PAGE_ERROR = 'Номер сторінки — ціле число від 1';
const productId = id('Неправильний ідентифікатор продукту');

// Порожні параметри відкидаємо: ?q=&page= означає те саме, що й без них
function dropBlank(query) {
  if (typeof query !== 'object' || query === null || Array.isArray(query)) return query;
  return Object.fromEntries(Object.entries(query).filter(([, value]) => !isBlank(value)));
}

// "45" → 45; нечисловий рядок стає NaN, і zod повертає помилку
function toNumber(value) {
  return typeof value === 'string' ? Number(value) : value;
}

// "1,2" або ['1', '2,3'] → ['1', '2', '3']; зайві коми й пробіли пропускаємо
function splitList(value) {
  if (value === undefined) return [];
  const parts = Array.isArray(value) ? value : [value];
  return parts
    .flatMap((part) => String(part).split(','))
    .map((part) => part.trim())
    .filter((part) => part !== '');
}

// Список id продуктів: "1,2,3" → [1, 2, 3]; нечислове id дає помилку, а не зникає мовчки
function idList(value) {
  return splitList(value).map(Number);
}

/**
 * Критерії пошуку рецептів: search.service.js на сервері передає їх у searchRecipes із search.js.
 * @typedef {object} SearchCriteria
 * @property {string} [q] текст запиту без пробілів по краях
 * @property {string} [category] slug категорії
 * @property {number[]} include id продуктів, які мають бути в рецепті всі; [] — без умови
 * @property {number[]} exclude id продуктів, яких не має бути жодного; [] — без умови
 * @property {number} [maxTime] найбільший сумарний час (підготовка + приготування), хв
 * @property {number} [kcalMin] найменша калорійність порції, ккал
 * @property {number} [kcalMax] найбільша калорійність порції, ккал
 * @property {string[]} difficulty допустимі коди складності (DIFFICULTY); [] — будь-яка
 * @property {number} [minRating] найменша середня оцінка
 * @property {string} sort код сортування (SORT_CODES), за замовчуванням relevance
 * @property {number} page номер сторінки, за замовчуванням 1
 * @property {number} limit розмір сторінки, за замовчуванням 12
 */

/**
 * Рядок запиту GET /recipes; результат — SearchCriteria. Порожній параметр — те саме, що відсутній.
 * Правило: час 1–2880 хв, ккал 0–5000 (мінімум ≤ максимум), рейтинг 0–5, на сторінці до 48.
 */
export const searchQuerySchema = z.preprocess(
  dropBlank,
  z
    .object({
      q: z
        .string('Неправильний пошуковий запит')
        .trim()
        .max(100, 'Не більше 100 символів')
        .optional(),
      category: slug('Неправильна категорія').optional(),
      include: z.preprocess(idList, z.array(productId)),
      exclude: z.preprocess(idList, z.array(productId)),
      maxTime: z.preprocess(toNumber, intInRange(1, 2880).optional()),
      kcalMin: z.preprocess(toNumber, numberInRange(0, 5000).optional()),
      kcalMax: z.preprocess(toNumber, numberInRange(0, 5000).optional()),
      difficulty: z.preprocess(splitList, z.array(z.enum(DIFFICULTY, 'Невідома складність'))),
      minRating: z.preprocess(toNumber, numberInRange(0, 5).optional()),
      sort: z.enum(SORT_CODES, 'Невідомий спосіб сортування').default('relevance'),
      page: z.preprocess(toNumber, z.int(PAGE_ERROR).min(1, PAGE_ERROR).default(1)),
      limit: z.preprocess(toNumber, intInRange(1, MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE)),
    })
    .refine(
      (criteria) =>
        criteria.kcalMin === undefined ||
        criteria.kcalMax === undefined ||
        criteria.kcalMin <= criteria.kcalMax,
      { path: ['kcalMax'], error: 'Максимум калорій не може бути меншим за мінімум' },
    ),
);

/**
 * Параметри «що приготувати» після перевірки.
 * @typedef {object} WhatToCookQuery
 * @property {number[]} have id продуктів, які є в користувача
 * @property {number} minCoverage найменша частка інгредієнтів рецепта, які вже є (0–1)
 */

/**
 * Рядок запиту GET /recipes/what-to-cook; результат — WhatToCookQuery.
 * Правило: 1–100 продуктів, частка від 0 до 1 (за замовчуванням 0,5).
 */
export const whatToCookQuerySchema = z.preprocess(
  dropBlank,
  z.object({
    have: z.preprocess(
      idList,
      z.array(productId).min(1, 'Оберіть хоча б один продукт').max(100, 'Не більше 100 продуктів'),
    ),
    minCoverage: z.preprocess(toNumber, numberInRange(0, 1).default(DEFAULT_MIN_COVERAGE)),
  }),
);
