import { describe, it, expect } from 'vitest';
import { filterRecipes, searchRecipes, sortRecipes } from '../src/search.js';

// Рецепт із типовими значеннями: у тесті задаємо лише ті поля, які перевіряємо
function makeRecipe(fields) {
  return {
    title: 'Рецепт',
    description: '',
    categorySlug: 'soups',
    difficulty: 'EASY',
    prepMinutes: 10,
    cookMinutes: 10,
    ratingAvg: 0,
    ratingCount: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    kcalPerServing: 250,
    ingredients: [],
    ...fields,
  };
}

function ids(recipes) {
  return recipes.map((recipe) => recipe.id);
}

describe('searchRecipes', () => {
  it('ranks a title hit above an ingredient hit above a description hit, returns the page and takes the given site mean', () => {
    const recipes = [
      makeRecipe({ id: 1, title: 'Пиріг', description: 'З грибним соусом' }),
      makeRecipe({ id: 2, title: 'Деруни з грибами' }),
      makeRecipe({ id: 3, title: 'Борщ', description: 'Класичний' }),
      makeRecipe({
        id: 4,
        title: 'Вареники',
        ingredients: [{ ingredientId: 7, name: 'Гриби білі' }],
      }),
    ];

    const { items, ...meta } = searchRecipes(recipes, { q: 'гриб', limit: 2 });
    expect(ids(items)).toEqual([2, 4]);
    // Повертаються ті самі об’єкти, які передали
    expect(items[0]).toBe(recipes[1]);
    expect(meta).toEqual({ total: 3, page: 1, limit: 2, pages: 2 });

    const secondPage = searchRecipes(recipes, { q: 'гриб', limit: 2, page: 2 });
    expect(ids(secondPage.items)).toEqual([1]);

    // Передане середнє по сайту C = 2 замінює середнє вхідних рецептів (4): рецепт без голосів
    // отримує 2 і стоїть нижче за 4 з одним голосом, хоча за алфавітом Борщ раніше за Вареники
    const rated = [
      makeRecipe({ id: 5, title: 'Борщ' }),
      makeRecipe({ id: 6, title: 'Вареники', ratingAvg: 4, ratingCount: 1 }),
    ];
    expect(ids(searchRecipes(rated, { sort: 'rating' }, 2).items)).toEqual([6, 5]);
  });

  it('finds м’ясо whatever apostrophe and letter case the query and the text use', () => {
    const recipes = [
      makeRecipe({ id: 1, title: "Тушковане м'ясо" }),
      makeRecipe({
        id: 2,
        title: 'Плов',
        ingredients: [{ ingredientId: 5, name: 'Мʼясо яловиче' }],
      }),
      makeRecipe({ id: 3, title: 'Рагу', description: 'М’ЯСО з овочами' }),
      makeRecipe({ id: 4, title: 'Овочеве рагу' }),
    ];

    for (const q of ['м’ясо', "М'ЯСО", 'мʼясо', "'м'ясо'"]) {
      expect(ids(searchRecipes(recipes, { q }).items)).toEqual([1, 2, 3]);
    }
  });
});

describe('filterRecipes', () => {
  it('keeps only recipes that pass category, time, kcal, difficulty and rating together', () => {
    const recipes = [
      makeRecipe({
        id: 1,
        difficulty: 'MEDIUM',
        prepMinutes: 20,
        cookMinutes: 40,
        kcalPerServing: 400,
        ratingAvg: 4,
      }),
      makeRecipe({ id: 2, categorySlug: 'salads', ratingAvg: 5 }),
      makeRecipe({ id: 3, prepMinutes: 30, cookMinutes: 31, ratingAvg: 5 }),
      makeRecipe({ id: 4, kcalPerServing: 199, ratingAvg: 5 }),
      makeRecipe({ id: 5, kcalPerServing: null, ratingAvg: 5 }),
      makeRecipe({ id: 6, kcalPerServing: 401, ratingAvg: 5 }),
      makeRecipe({ id: 7, difficulty: 'HARD', ratingAvg: 5 }),
      makeRecipe({ id: 8, ratingAvg: 3.9 }),
    ];
    const criteria = {
      category: 'soups',
      maxTime: 60,
      kcalMin: 200,
      kcalMax: 400,
      difficulty: ['EASY', 'MEDIUM'],
      minRating: 4,
    };

    expect(ids(filterRecipes(recipes, criteria))).toEqual([1]);
  });

  it('requires every included ingredient and rejects any excluded one', () => {
    const withIngredients = (id, ingredientIds) =>
      makeRecipe({ id, ingredients: ingredientIds.map((ingredientId) => ({ ingredientId })) });
    const recipes = [
      withIngredients(1, [10, 20, 30]),
      withIngredients(2, [10, 30]),
      withIngredients(3, [10, 20, 40]),
      withIngredients(4, [20]),
    ];

    expect(ids(filterRecipes(recipes, { include: [10, 20] }))).toEqual([1, 3]);
    expect(ids(filterRecipes(recipes, { exclude: [30, 40] }))).toEqual([4]);
  });
});

describe('sortRecipes', () => {
  it('orders by each sort option and breaks ties by the Ukrainian alphabet', () => {
    const recipes = [
      makeRecipe({
        id: 1,
        title: 'Імбирне печиво',
        prepMinutes: 20,
        cookMinutes: 10,
        kcalPerServing: 350,
        ratingAvg: 5,
        ratingCount: 1,
        createdAt: '2026-03-01T12:00:00.000Z',
      }),
      makeRecipe({
        id: 2,
        title: 'Апельсиновий пиріг',
        prepMinutes: 15,
        cookMinutes: 15,
        kcalPerServing: null,
        ratingAvg: 4.6,
        ratingCount: 50,
        createdAt: '2026-01-10T12:00:00.000Z',
      }),
      makeRecipe({
        id: 3,
        title: 'Борщ',
        description: 'Класичний борщ',
        prepMinutes: 30,
        cookMinutes: 60,
        kcalPerServing: 120,
        ratingAvg: 3.5,
        ratingCount: 40,
        createdAt: new Date('2026-05-20T12:00:00.000Z'),
      }),
      makeRecipe({
        id: 4,
        title: 'Єврейська хала',
        prepMinutes: 10,
        cookMinutes: 10,
        kcalPerServing: 280,
        createdAt: '2026-02-14T12:00:00.000Z',
      }),
    ];

    expect(ids(sortRecipes(recipes, 'relevance', ['борщ']))).toEqual([3, 2, 1, 4]);
    // 5,0 з одним голосом нижче за 4,6 з п’ятдесятьма; рецепт без голосів отримує середнє C
    expect(ids(sortRecipes(recipes, 'rating'))).toEqual([2, 1, 4, 3]);
    // Апельсиновий пиріг та Імбирне печиво готуються однаково довго: А йде раніше за І
    expect(ids(sortRecipes(recipes, 'time'))).toEqual([4, 2, 1, 3]);
    expect(ids(sortRecipes(recipes, 'kcal'))).toEqual([3, 4, 1, 2]);
    expect(ids(sortRecipes(recipes, 'newest'))).toEqual([3, 1, 4, 2]);

    // Апостроф не впливає на порядок: Мак… стоїть перед М’ясо…
    const equalTime = [
      makeRecipe({ id: 5, title: 'М’ясо по-французьки' }),
      makeRecipe({ id: 6, title: 'Макаронна запіканка' }),
    ];
    expect(ids(sortRecipes(equalTime, 'time'))).toEqual([6, 5]);
  });
});
