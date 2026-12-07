import { prisma } from '../src/models/prisma.js';

// Записи для тестів рецептів. У тесті задаємо лише поля, які він перевіряє,
// решта отримує типові значення; лічильник робить назви й slug унікальними.
let counter = 0;

export function createCategory(overrides = {}) {
  counter += 1;
  return prisma.category.create({
    data: { name: `Категорія ${counter}`, slug: `category-${counter}`, ...overrides },
  });
}

// Інгредієнт довідника, який вимірюють масою; харчова цінність на 100 г,
// густина й маса однієї штуки не задані
export function createIngredient(overrides = {}) {
  counter += 1;
  return prisma.ingredient.create({
    data: {
      name: `Інгредієнт ${counter}`,
      group: 'other',
      unitKind: 'MASS',
      kcal: 100,
      protein: 5,
      fat: 5,
      carbs: 10,
      ...overrides,
    },
  });
}

// Рецепт (за замовчуванням опублікований, легкий, на 2 порції); повертає створений рядок.
// ingredients — [{ ingredient, quantity, unit, note? }], steps — тексти кроків, решта — поля Recipe
export function createRecipe({
  author,
  category,
  ingredients = [],
  steps = ['Змішати всі продукти'],
  ...fields
}) {
  counter += 1;
  return prisma.recipe.create({
    data: {
      title: `Рецепт ${counter}`,
      slug: `recipe-${counter}`,
      description: 'Опис рецепта',
      servings: 2,
      prepMinutes: 10,
      cookMinutes: 20,
      difficulty: 'EASY',
      status: 'PUBLISHED',
      ...fields,
      authorId: author.id,
      categoryId: category.id,
      ingredients: {
        create: ingredients.map((line, index) => ({
          ingredientId: line.ingredient.id,
          quantity: line.quantity,
          unit: line.unit,
          note: line.note ?? null,
          position: index + 1,
        })),
      },
      steps: { create: steps.map((text, index) => ({ position: index + 1, text })) },
    },
  });
}
