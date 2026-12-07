import { toGrams } from './units.js';

// Поживні показники, задані в довіднику на 100 г продукту
const NUTRIENTS = ['kcal', 'protein', 'fat', 'carbs'];

/**
 * @typedef {{ kcal: number, protein: number, fat: number, carbs: number }} Nutrition
 */

/**
 * Рахує калорійність і БЖВ рецепта разом і на одну порцію.
 * Формула: E = Σ mᵢ/100 · eᵢ; E₁ = E / N.
 * Інгредієнти, які не вдалося перевести в грами, потрапляють в unknown.
 * @param {import('./units.js').RecipeLine[]} lines
 * @param {number} servings кількість порцій (менше 1 або не задано — 1)
 * @returns {{ total: Nutrition, perServing: Nutrition, unknown: { ingredientId: number, name: string }[] }}
 */
export function calcNutrition(lines, servings) {
  const total = { kcal: 0, protein: 0, fat: 0, carbs: 0 };
  const unknown = [];
  for (const line of lines) {
    // «За смаком» не рахуємо і невідомим не вважаємо
    if (typeof line.quantity !== 'number' || line.unit === 'to_taste') continue;
    const grams = toGrams(line.quantity, line.unit, line);
    if (grams === null) {
      if (!unknown.some((item) => item.ingredientId === line.ingredientId)) {
        unknown.push({ ingredientId: line.ingredientId, name: line.name });
      }
      continue;
    }
    for (const key of NUTRIENTS) {
      total[key] += (grams / 100) * line[key];
    }
  }
  const portions = servings >= 1 ? servings : 1;
  const perServing = {};
  for (const key of NUTRIENTS) {
    perServing[key] = total[key] / portions;
  }
  return { total: roundNutrition(total), perServing: roundNutrition(perServing), unknown };
}

// Калорії — до цілого, білки, жири й вуглеводи — до десятих
function roundNutrition(values) {
  return {
    kcal: Math.round(values.kcal),
    protein: Math.round(values.protein * 10) / 10,
    fat: Math.round(values.fat * 10) / 10,
    carbs: Math.round(values.carbs * 10) / 10,
  };
}
