// Розрахунок рейтингу рецептів: середня оцінка, середнє по сайту і байєсівський рейтинг
import { RATING_PRIOR_VOTES } from './constants.js';

/**
 * Середня оцінка рецепта, округлена до двох знаків після коми.
 * Формула: R̄ = Σ rᵢ / n
 * @param {number[]} values оцінки користувачів (1–5)
 * @returns {number} середнє або 0, якщо оцінок немає
 */
export function average(values) {
  if (values.length === 0) return 0;
  let sum = 0;
  for (const value of values) {
    sum += value;
  }
  // Множимо суму на 100 ще до ділення, щоб округлення не зіпсувала похибка дробів
  return Math.round((sum * 100) / values.length) / 100;
}

/**
 * Байєсівський рейтинг: середня оцінка, «підтягнута» до середнього по сайту, поки голосів мало.
 * Формула: W = v/(v+m)·R + m/(v+m)·C
 * @param {number} R середня оцінка рецепта
 * @param {number} v кількість голосів за рецепт
 * @param {number} C середня оцінка по всіх рецептах
 * @param {number} [m] кількість «умовних» голосів із оцінкою C
 * @returns {number} рейтинг без округлення
 */
export function bayesianRating(R, v, C, m = RATING_PRIOR_VOTES) {
  // Голосів немає: рецепт отримує просто середнє по сайту
  if (!v) return C;
  return (v / (v + m)) * R + (m / (v + m)) * C;
}

/**
 * Середня оцінка по всіх рецептах, де кожен рецепт важить стільки, скільки за нього голосів.
 * Формула: C = Σ Rᵢ·vᵢ / Σ vᵢ
 * @param {{ ratingAvg: number, ratingCount: number }[]} recipes
 * @returns {number} середнє або 0, якщо голосів немає зовсім
 */
export function globalMeanRating(recipes) {
  let weightedSum = 0;
  let votes = 0;
  for (const recipe of recipes) {
    weightedSum += recipe.ratingAvg * recipe.ratingCount;
    votes += recipe.ratingCount;
  }
  if (votes === 0) return 0;
  return weightedSum / votes;
}
