// «Що приготувати з наявних продуктів»: рецепти, для яких у користувача є більшість продуктів
import { ALWAYS_AVAILABLE, DEFAULT_MIN_COVERAGE } from './constants.js';
import { bayesianRating, globalMeanRating } from './rating.js';
import { normalizeText } from './search.js';

/**
 * Рецепт для підбору за продуктами. Інші поля рецепта повертаються без змін.
 * @typedef {object} WhatToCookRecipe
 * @property {number} id
 * @property {string} title
 * @property {number} ratingAvg
 * @property {number} ratingCount
 * @property {{ ingredientId: number, name: string, unit: string }[]} ingredients
 */

/**
 * Рецепт разом із тим, яких продуктів для нього вистачає.
 * @typedef {object} AvailabilityResult
 * @property {WhatToCookRecipe} recipe
 * @property {number} coverage частка потрібних продуктів, які є (від 0 до 1)
 * @property {{ id: number, name: string }[]} matched потрібні продукти, які є
 * @property {{ id: number, name: string }[]} missing потрібні продукти, яких немає
 */

// Назви продуктів, які є на кожній кухні, у вигляді для порівняння
const ALWAYS_AVAILABLE_NAMES = ALWAYS_AVAILABLE.map((name) => normalizeText(name));

// Порівняння назв за правилами українського алфавіту; апостроф і розділові знаки не впливають на порядок
const collator = new Intl.Collator('uk', { ignorePunctuation: true });

// Потрібні продукти рецепта без повторів, у порядку рядків рецепта.
// Не враховуємо рядки «за смаком» і продукти, які є завжди (вода, сіль, перець).
function requiredIngredients(recipe) {
  const required = [];
  const addedIds = new Set();
  for (const line of recipe.ingredients) {
    if (line.unit === 'to_taste') continue;
    if (ALWAYS_AVAILABLE_NAMES.includes(normalizeText(line.name))) continue;
    if (addedIds.has(line.ingredientId)) continue;
    addedIds.add(line.ingredientId);
    required.push({ id: line.ingredientId, name: line.name });
  }
  return required;
}

/**
 * Підбирає рецепти за наявними продуктами: частка наявних не менша за minCoverage і є хоча б
 * один наявний продукт. Порядок: частка ↓, кількість відсутніх ↑, байєсівський рейтинг ↓, назва.
 * Формула: coverage = |H ∩ R| / |R|
 * @param {WhatToCookRecipe[]} recipes
 * @param {number[]} haveIds id продуктів, які є в користувача (H)
 * @param {{ minCoverage?: number }} [options]
 * @returns {AvailabilityResult[]}
 */
export function rankByAvailability(recipes, haveIds, { minCoverage = DEFAULT_MIN_COVERAGE } = {}) {
  const have = new Set(haveIds);
  const ratingMean = globalMeanRating(recipes);
  const results = [];

  for (const recipe of recipes) {
    const required = requiredIngredients(recipe);
    const matched = required.filter((item) => have.has(item.id));
    const missing = required.filter((item) => !have.has(item.id));
    // Якщо потрібних продуктів немає зовсім, вважаємо, що всього вистачає
    const coverage = required.length === 0 ? 1 : matched.length / required.length;
    if (matched.length > 0 && coverage >= minCoverage) {
      results.push({ recipe, coverage, matched, missing });
    }
  }

  // Байєсівський рейтинг рецепта з результату
  const ratingOf = (result) =>
    bayesianRating(result.recipe.ratingAvg, result.recipe.ratingCount, ratingMean);

  results.sort(
    (a, b) =>
      b.coverage - a.coverage ||
      a.missing.length - b.missing.length ||
      ratingOf(b) - ratingOf(a) ||
      collator.compare(a.recipe.title, b.recipe.title),
  );
  return results;
}
