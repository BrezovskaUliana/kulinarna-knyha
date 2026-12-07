import { describe, it, expect } from 'vitest';
import { rankByAvailability } from '../src/whatToCook.js';

// Назви продуктів за id
const NAMES = {
  1: 'картопля',
  2: 'цибуля',
  3: 'яйце',
  4: 'борошно',
  5: 'сметана',
  6: 'гриби',
  7: 'молоко',
  8: 'сир',
};

// Рецепт, у якому кожен продукт вказано в грамах
function makeRecipe(id, title, ingredientIds, ratingAvg = 0, ratingCount = 0) {
  const ingredients = ingredientIds.map((ingredientId) => ({
    ingredientId,
    name: NAMES[ingredientId],
    unit: 'g',
  }));
  return { id, title, ratingAvg, ratingCount, ingredients };
}

describe('rankByAvailability', () => {
  it('ranks by coverage, then by missing count, then by rating and drops low coverage', () => {
    const recipes = [
      makeRecipe(1, 'Гуляш', [1, 2, 5, 6, 7, 8]),
      makeRecipe(2, 'Сирники', [8, 4, 5, 3]),
      makeRecipe(3, 'Млинці', [4, 7], 4, 20),
      makeRecipe(4, 'Вареники з картоплею та грибами', [4, 3, 6, 1, 2, 7]),
      makeRecipe(5, 'Омлет', [3, 7], 4.8, 20),
      makeRecipe(6, 'Картопля з сиром', [1, 2, 8]),
      makeRecipe(7, 'Деруни', [1, 2, 3, 4]),
      makeRecipe(8, 'Салат зі сметаною', [5, 8]),
    ];
    const have = [1, 2, 3, 4];

    const ranked = rankByAvailability(recipes, have);
    expect(ranked.map((result) => result.recipe.id)).toEqual([7, 6, 4, 5, 3, 2]);
    expect(ranked.map((result) => result.coverage)).toEqual([1, 2 / 3, 4 / 6, 0.5, 0.5, 0.5]);
    expect(ranked[2]).toEqual({
      recipe: recipes[3],
      coverage: 4 / 6,
      matched: [
        { id: 4, name: 'борошно' },
        { id: 3, name: 'яйце' },
        { id: 1, name: 'картопля' },
        { id: 2, name: 'цибуля' },
      ],
      missing: [
        { id: 6, name: 'гриби' },
        { id: 7, name: 'молоко' },
      ],
    });

    const strict = rankByAvailability(recipes, have, { minCoverage: 0.6 });
    expect(strict.map((result) => result.recipe.id)).toEqual([7, 6, 4]);
  });

  it('ignores «за смаком» lines and products that are always at hand', () => {
    const recipe = {
      id: 1,
      title: 'Картопляне пюре',
      ratingAvg: 0,
      ratingCount: 0,
      ingredients: [
        { ingredientId: 1, name: 'картопля', unit: 'g' },
        { ingredientId: 7, name: 'молоко', unit: 'ml' },
        { ingredientId: 10, name: 'масло вершкове', unit: 'to_taste' },
        { ingredientId: 20, name: 'Сіль', unit: 'tsp' },
        { ingredientId: 21, name: 'вода', unit: 'ml' },
        { ingredientId: 11, name: 'кріп', unit: 'to_taste' },
        { ingredientId: 22, name: 'перець чорний мелений', unit: 'pinch' },
        // Той самий кріп ще й із кількістю — тоді він потрібен
        { ingredientId: 11, name: 'кріп', unit: 'g' },
        { ingredientId: 2, name: 'цибуля', unit: 'pcs' },
      ],
    };

    expect(rankByAvailability([recipe], [1, 7])).toEqual([
      {
        recipe,
        coverage: 0.5,
        matched: [
          { id: 1, name: 'картопля' },
          { id: 7, name: 'молоко' },
        ],
        missing: [
          { id: 11, name: 'кріп' },
          { id: 2, name: 'цибуля' },
        ],
      },
    ]);
  });
});
