import { z } from 'zod';
import { optionalText } from './common.js';

const VALUE_ERROR = 'Оцінка має бути від 1 до 5';

/**
 * Оцінка рецепта після перевірки.
 * @typedef {object} RatingInput
 * @property {number} value оцінка
 * @property {string} [comment] коментар; порожній рядок — без коментаря
 */

/**
 * Тіло запиту PUT /recipes/:id/rating; результат — RatingInput.
 * Правило: оцінка — ціле число від 1 до 5, коментар до 1000 символів.
 */
export const ratingSchema = z.object({
  value: z.int(VALUE_ERROR).min(1, VALUE_ERROR).max(5, VALUE_ERROR),
  comment: optionalText(1000),
});
