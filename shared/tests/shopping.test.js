import { describe, it, expect } from 'vitest';
import { aggregateShoppingList, groupItems } from '../src/shopping.js';

// Рядок рецепта; поля, не важливі для списку покупок, мають типові значення
function line(fields) {
  return {
    unitKind: 'MASS',
    kcal: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
    densityGPerMl: null,
    gramsPerPiece: null,
    ...fields,
  };
}

describe('список покупок з кількох рецептів', () => {
  it('сумує інгредієнт після перерахунку порцій і сортує за групою, потім за назвою', () => {
    const potato = { ingredientId: 1, name: 'Картопля', group: 'vegetables' };
    const soup = {
      servings: 4,
      ingredients: [
        line({ ...potato, quantity: 800, unit: 'g' }),
        line({ ingredientId: 2, name: 'Цибуля', group: 'vegetables', quantity: 1, unit: 'pcs' }),
        line({ ingredientId: 3, name: 'Молоко', group: 'dairy_eggs', quantity: 400, unit: 'ml' }),
      ],
    };
    const salad = {
      servings: 2,
      ingredients: [
        line({
          ingredientId: 6,
          name: 'Олія соняшникова',
          group: 'oils_fats',
          quantity: 1,
          unit: 'tbsp',
        }),
        line({ ...potato, quantity: 300, unit: 'g' }),
        line({ ingredientId: 5, name: 'Імбир', group: 'vegetables', quantity: 10, unit: 'g' }),
        line({ ingredientId: 4, name: 'Буряк', group: 'vegetables', quantity: 1, unit: 'pcs' }),
      ],
    };
    const items = aggregateShoppingList([
      { recipe: soup, servings: 2 },
      { recipe: salad, servings: 4 },
    ]);
    expect(items).toEqual([
      { ingredientId: 4, name: 'Буряк', group: 'vegetables', quantity: 2, unit: 'pcs' },
      { ingredientId: 5, name: 'Імбир', group: 'vegetables', quantity: 20, unit: 'g' },
      { ingredientId: 1, name: 'Картопля', group: 'vegetables', quantity: 1, unit: 'kg' },
      { ingredientId: 2, name: 'Цибуля', group: 'vegetables', quantity: 0.5, unit: 'pcs' },
      { ingredientId: 3, name: 'Молоко', group: 'dairy_eggs', quantity: 200, unit: 'ml' },
      { ingredientId: 6, name: 'Олія соняшникова', group: 'oils_fats', quantity: 2, unit: 'tbsp' },
    ]);
    const groups = groupItems([...items].reverse());
    expect(groups.map((group) => [group.group, group.label, group.items.length])).toEqual([
      ['vegetables', 'овочі', 4],
      ['dairy_eggs', 'молочні продукти та яйця', 1],
      ['oils_fats', 'олії та жири', 1],
    ]);
  });

  it('інгредієнт «за смаком» в обох рецептах дає один рядок без кількості', () => {
    const salt = line({
      ingredientId: 7,
      name: 'Сіль',
      group: 'spices',
      quantity: null,
      unit: 'to_taste',
    });
    const items = aggregateShoppingList([
      { recipe: { servings: 4, ingredients: [salt] }, servings: 2 },
      { recipe: { servings: 2, ingredients: [salt] }, servings: 2 },
    ]);
    expect(items).toEqual([
      { ingredientId: 7, name: 'Сіль', group: 'spices', quantity: null, unit: 'to_taste' },
    ]);
  });

  it('той самий інгредієнт у мл і в г сумує в грамах через густину', () => {
    const oil = {
      ingredientId: 6,
      name: 'Олія соняшникова',
      group: 'oils_fats',
      densityGPerMl: 0.92,
    };
    const items = aggregateShoppingList([
      {
        recipe: { servings: 2, ingredients: [line({ ...oil, quantity: 250, unit: 'ml' })] },
        servings: 2,
      },
      {
        recipe: { servings: 1, ingredients: [line({ ...oil, quantity: 70, unit: 'g' })] },
        servings: 1,
      },
    ]);
    expect(items).toEqual([
      { ingredientId: 6, name: 'Олія соняшникова', group: 'oils_fats', quantity: 300, unit: 'g' },
    ]);
  });
});
