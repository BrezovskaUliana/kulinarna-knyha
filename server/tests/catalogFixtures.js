// Фабрики категорій, продуктів і рецептів для API-тестів
import { prisma } from '../src/models/prisma.js';

let counter = 0;

export async function createCategory(overrides = {}) {
  counter += 1;
  return prisma.category.create({
    data: {
      name: `Категорія ${counter}`,
      slug: `category-${counter}`,
      description: null,
      sortOrder: counter,
      ...overrides,
    },
  });
}

export async function createIngredient(overrides = {}) {
  counter += 1;
  return prisma.ingredient.create({
    data: {
      name: `продукт ${counter}`,
      group: 'vegetables',
      unitKind: 'MASS',
      kcal: 40,
      protein: 1,
      fat: 0.5,
      carbs: 8,
      ...overrides,
    },
  });
}

export async function createRecipe({ author, category, ingredient, ...overrides }) {
  const recipeCategory = category ?? (await createCategory());
  const recipeIngredient = ingredient ?? (await createIngredient());
  counter += 1;
  return prisma.recipe.create({
    data: {
      title: `Рецепт ${counter}`,
      slug: `recipe-${counter}`,
      description: '',
      servings: 2,
      prepMinutes: 10,
      cookMinutes: 20,
      difficulty: 'EASY',
      status: 'PUBLISHED',
      authorId: author.id,
      categoryId: recipeCategory.id,
      steps: { create: [{ position: 1, text: 'Змішати всі продукти.' }] },
      ingredients: {
        create: [{ ingredientId: recipeIngredient.id, quantity: 100, unit: 'g', position: 1 }],
      },
      ...overrides,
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
