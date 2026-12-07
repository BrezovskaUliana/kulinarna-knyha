import { UNITS, WATER_DENSITY } from './constants.js';

/**
 * Рядок інгредієнта в рецепті (сервер збирає його з рядків бази даних).
 * @typedef {object} RecipeLine
 * @property {number} ingredientId
 * @property {string} name
 * @property {string} group код групи з PRODUCT_GROUPS
 * @property {string} unit код одиниці з UNITS
 * @property {number|null} quantity null для «за смаком»
 * @property {'MASS'|'VOLUME'|'PIECE'} unitKind
 * @property {number} kcal на 100 г
 * @property {number} protein на 100 г
 * @property {number} fat на 100 г
 * @property {number} carbs на 100 г
 * @property {number|null} densityGPerMl густина, г/мл
 * @property {number|null} gramsPerPiece маса однієї штуки, г
 */

// Базова одиниця для кожного виду одиниць
const BASE_UNITS = { mass: 'g', volume: 'ml', piece: 'pcs' };

/**
 * Переводить кількість у базову одиницю свого виду: г, мл або шт.
 * Формула: q_баз = q · k, де k — скільки базових одиниць в одній одиниці (toBase).
 * @param {number|null|undefined} quantity
 * @param {string} unit код з UNITS
 * @returns {{ quantity: number|null, base: 'g'|'ml'|'pcs'|null }}
 */
export function toBaseUnit(quantity, unit) {
  const info = UNITS[unit];
  const base = info ? BASE_UNITS[info.kind] : undefined;
  // «За смаком», невідома одиниця або немає кількості
  if (typeof quantity !== 'number' || !base) return { quantity: null, base: null };
  return { quantity: quantity * info.toBase, base };
}

/**
 * Переводить кількість інгредієнта в грами.
 * Формула: m = q·k (маса); m = V·ρ (об’єм); m = n·m₁ (штуки).
 * @param {number|null|undefined} quantity
 * @param {string} unit код з UNITS
 * @param {RecipeLine} ingredient потрібні group, densityGPerMl і gramsPerPiece
 * @returns {number|null} null, якщо перевести в грами неможливо
 */
export function toGrams(quantity, unit, ingredient) {
  const { quantity: baseQuantity, base } = toBaseUnit(quantity, unit);
  if (base === 'g') return baseQuantity;
  if (base === 'ml') {
    const density = densityOf(ingredient);
    return density === null ? null : baseQuantity * density;
  }
  if (base === 'pcs') {
    const pieceGrams = ingredient.gramsPerPiece;
    return isMissing(pieceGrams) ? null : baseQuantity * pieceGrams;
  }
  return null;
}

// Густина, г/мл: власна; для напоїв без неї — як у води; інакше невідома
function densityOf(ingredient) {
  if (!isMissing(ingredient.densityGPerMl)) return ingredient.densityGPerMl;
  if (ingredient.group === 'drinks') return WATER_DENSITY;
  return null;
}

// Значення не задане в довіднику
function isMissing(value) {
  return value === null || value === undefined;
}
