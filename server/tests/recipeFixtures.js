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
// category — якщо не задана, створюється нова. Рядки складу: або ingredient (одна позиція, 100 г),
// або ingredients — [{ ingredient, quantity, unit, note? }]; steps — тексти кроків, решта — поля Recipe
export async function createRecipe({
  author,
  category,
  ingredient,
  ingredients = [],
  steps = ['Змішати всі продукти'],
  ...fields
}) {
  const recipeCategory = category ?? (await createCategory());
  const lines = ingredient ? [{ ingredient, quantity: 100, unit: 'g' }] : ingredients;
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
      categoryId: recipeCategory.id,
      ingredients: {
        create: lines.map((line, index) => ({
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

// Тіло запиту POST /recipes, яке проходить recipeInputSchema
export function recipeBody({ categoryId, ingredientId, ...overrides }) {
  return {
    title: 'Сирники зі сметаною',
    description: 'Ніжні сирники на сніданок.',
    servings: 4,
    prepMinutes: 15,
    cookMinutes: 20,
    difficulty: 'EASY',
    categoryId,
    imageUrl: null,
    ingredients: [{ ingredientId, quantity: 500, unit: 'g', note: 'кисломолочний сир' }],
    steps: [
      { text: 'Змішати сир з яйцем і борошном.' },
      { text: 'Обсмажити з двох боків до рум’яної скоринки.' },
    ],
    ...overrides,
  };
}
