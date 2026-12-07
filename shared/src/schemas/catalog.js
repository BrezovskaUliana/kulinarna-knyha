import { z } from 'zod';
import { PRODUCT_GROUP_CODES, UNIT_KINDS } from '../constants.js';
import { blankToUndefined, id, intInRange, numberInRange, slug, text } from './common.js';

// Необов’язкове число більше 0 і не більше max; null — значення невідоме
function optionalPositive(max) {
  const message = `Вкажіть число більше 0 і не більше ${max}`;
  return z.number(message).positive(message).max(max, message).nullable().optional();
}

/**
 * Дані категорії після перевірки.
 * @typedef {object} CategoryInput
 * @property {string} name назва
 * @property {string} [slug] частина адреси категорії; порожній рядок — те саме, що не передали
 * @property {string|null} [description] опис
 * @property {number} [sortOrder] порядок у списку
 */

/**
 * Тіло запиту POST /categories; результат — CategoryInput.
 * Для PATCH сервер бере categorySchema.partial().
 * Правило: назва 2–60 символів, slug з малих латинських літер, цифр і дефісів, порядок 0–1000.
 */
export const categorySchema = z.object({
  name: text(2, 60),
  slug: z.preprocess(
    blankToUndefined,
    slug('Slug може містити лише малі латинські літери, цифри й дефіси між словами').optional(),
  ),
  description: z
    .string('Опис має бути текстом')
    .trim()
    .max(500, 'Не більше 500 символів')
    .nullable()
    .optional(),
  sortOrder: intInRange(0, 1000).optional(),
});

/**
 * Дані продукту з довідника після перевірки. Поживні речовини — на 100 г продукту.
 * @typedef {object} IngredientInput
 * @property {string} name назва
 * @property {string} group код групи продуктів (PRODUCT_GROUP_CODES)
 * @property {string} unitKind як вимірюють продукт (UNIT_KINDS)
 * @property {number} kcal калорійність
 * @property {number} protein білки, г
 * @property {number} fat жири, г
 * @property {number} carbs вуглеводи, г
 * @property {number|null} [densityGPerMl] густина, г/мл
 * @property {number|null} [gramsPerPiece] маса однієї штуки, г
 * @property {number|null} [fdcId] id продукту в базі USDA FoodData Central
 */

/**
 * Тіло запиту POST /ingredients; результат — IngredientInput.
 * Для PATCH сервер бере ingredientSchema.partial().
 * Правило: назва 2–80 символів, ккал 0–900, білки, жири й вуглеводи 0–100 г, густина до 3 г/мл.
 */
export const ingredientSchema = z.object({
  name: text(2, 80),
  group: z.enum(PRODUCT_GROUP_CODES, 'Оберіть групу продуктів'),
  unitKind: z.enum(UNIT_KINDS, 'Оберіть спосіб вимірювання'),
  kcal: numberInRange(0, 900),
  protein: numberInRange(0, 100),
  fat: numberInRange(0, 100),
  carbs: numberInRange(0, 100),
  densityGPerMl: optionalPositive(3),
  gramsPerPiece: optionalPositive(5000),
  fdcId: id('Неправильний ідентифікатор USDA').nullable().optional(),
});
