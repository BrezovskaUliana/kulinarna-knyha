import { z } from 'zod';
import { DIFFICULTY, UNIT_CODES } from '../constants.js';
import { id, intInRange, isBlank, optionalText, text } from './common.js';

const IMAGE_ERROR = 'Вкажіть шлях до завантаженого зображення';
const INGREDIENTS_REQUIRED = 'Додайте хоча б один інгредієнт';
const STEPS_REQUIRED = 'Додайте хоча б один крок';

// «За смаком» — кількість не потрібна, тому будь-яке передане значення замінюємо на null
function dropQuantityToTaste(line) {
  return line?.unit === 'to_taste' ? { ...line, quantity: null } : line;
}

// Зображення: файл у /uploads/ або у /uploads/seed/, куди seed копіює фото демонстраційних рецептів
// (лише ім’я файлу з латинських літер, цифр, крапки, дефіса чи підкреслення — без інших підпапок,
// кодованих символів і «..»). Посилання на сторонні сайти не приймаються: CSP показує лише
// зображення з власного сервера, а PDF бере фото тільки з папки завантажень
function isImageUrl(value) {
  return /^\/uploads\/(?:seed\/)?[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value) && !value.includes('..');
}

/**
 * Рядок інгредієнта після перевірки.
 * @typedef {object} RecipeIngredientInput
 * @property {number} ingredientId id продукту з довідника
 * @property {number|null} quantity кількість; null для «за смаком»
 * @property {string} unit код одиниці виміру (UNIT_CODES)
 * @property {string} [note] примітка, напр. «дрібно нарізати»
 */

/**
 * Рядок інгредієнта в рецепті; результат — RecipeIngredientInput.
 * Правило: «за смаком» — кількість null, для інших одиниць вона обов’язкова, від 0,001 до 100 000
 * і не більше трьох знаків після коми — стільки показує сторінка рецепта, тож додатна кількість
 * ніде не стане нулем.
 */
export const recipeIngredientSchema = z.preprocess(
  dropQuantityToTaste,
  z
    .object({
      ingredientId: id('Оберіть інгредієнт'),
      quantity: z
        .number('Вкажіть кількість')
        // Замала кількість дає одну помилку, а не ще й про знаки після коми
        .min(0.001, { error: 'Кількість має бути не меншою за 0,001', abort: true })
        .multipleOf(0.001, 'Не більше трьох знаків після коми')
        .max(100000, 'Кількість не може перевищувати 100 000')
        .nullable(),
      unit: z.enum(UNIT_CODES, 'Оберіть одиницю виміру'),
      note: optionalText(100),
    })
    .refine((line) => line.unit === 'to_taste' || line.quantity !== null, {
      path: ['quantity'],
      error: 'Вкажіть кількість',
    }),
);

/**
 * Крок приготування.
 * Правило: текст кроку 3–1000 символів.
 */
export const recipeStepSchema = z.object({
  text: text(3, 1000),
});

/**
 * Рецепт після перевірки.
 * @typedef {object} RecipeInput
 * @property {string} title назва
 * @property {string} description опис; '' якщо не передали
 * @property {number} servings кількість порцій
 * @property {number} prepMinutes підготовка, хв
 * @property {number} cookMinutes приготування, хв
 * @property {string} difficulty код складності (DIFFICULTY)
 * @property {number} categoryId id категорії
 * @property {string|null} [imageUrl] шлях /uploads/…; '' → null
 * @property {RecipeIngredientInput[]} ingredients інгредієнти в порядку показу
 * @property {{ text: string }[]} steps кроки в порядку виконання
 */

/**
 * Тіло запиту POST /recipes і PATCH /recipes/:id; результат — RecipeInput.
 * Невідомі поля (status, authorId…) відкидаються.
 * Правило: назва 3–120 символів, 1–50 порцій, час 0–1440 хв, 1–50 інгредієнтів, 1–30 кроків.
 */
export const recipeInputSchema = z.object({
  title: text(3, 120),
  description: z
    .string('Опис має бути текстом')
    .trim()
    .max(2000, 'Не більше 2000 символів')
    .default(''),
  servings: intInRange(1, 50),
  prepMinutes: intInRange(0, 1440),
  cookMinutes: intInRange(0, 1440),
  difficulty: z.enum(DIFFICULTY, 'Оберіть складність'),
  categoryId: id('Оберіть категорію'),
  imageUrl: z.preprocess(
    (value) => (isBlank(value) ? null : value),
    z
      .string(IMAGE_ERROR)
      .trim()
      .max(500, 'Не більше 500 символів')
      .refine(isImageUrl, IMAGE_ERROR)
      .nullable()
      .optional(),
  ),
  ingredients: z
    .array(recipeIngredientSchema, INGREDIENTS_REQUIRED)
    .min(1, INGREDIENTS_REQUIRED)
    .max(50, 'Не більше 50 інгредієнтів'),
  steps: z
    .array(recipeStepSchema, STEPS_REQUIRED)
    .min(1, STEPS_REQUIRED)
    .max(30, 'Не більше 30 кроків'),
});
