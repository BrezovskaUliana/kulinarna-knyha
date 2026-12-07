import { z } from 'zod';
import { id, intInRange, optionalText } from './common.js';

const RECIPES_REQUIRED = 'Додайте хоча б один рецепт';

// Кожен рецепт можна додати до списку лише один раз
function hasUniqueRecipes(recipes) {
  const ids = recipes.map((recipe) => recipe.recipeId);
  return new Set(ids).size === ids.length;
}

/**
 * Новий список покупок після перевірки.
 * @typedef {object} ShoppingListInput
 * @property {string} [title] назва списку; порожній рядок — те саме, що не передали
 * @property {{ recipeId: number, servings: number }[]} recipes рецепти і кількість порцій
 */

/**
 * Тіло запиту POST /shopping-lists; результат — ShoppingListInput.
 * Правило: назва до 100 символів, 1–20 різних рецептів, 1–50 порцій кожного.
 */
export const shoppingListCreateSchema = z.object({
  title: optionalText(100),
  recipes: z
    .array(
      z.object({
        recipeId: id('Оберіть рецепт'),
        servings: intInRange(1, 50),
      }),
      RECIPES_REQUIRED,
    )
    .min(1, RECIPES_REQUIRED)
    .max(20, 'Не більше 20 рецептів')
    .refine(hasUniqueRecipes, 'Рецепти у списку не повинні повторюватися'),
});

/**
 * Тіло запиту PATCH /shopping-lists/:id/items/:itemId.
 * Правило: checked — true (куплено) або false.
 */
export const itemPatchSchema = z.object({
  checked: z.boolean('Позначка має бути true або false'),
});
