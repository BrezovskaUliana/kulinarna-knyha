import { describe, it, expect } from 'vitest';
import { aggregateShoppingList, groupItems } from '../src/shopping.js';
import { formatQuantity } from '../src/scaling.js';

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

  it('рецепт на власних порціях дає кількості зі сторінки, перерахований — округлені, а переведені в грами — угору', () => {
    const recipe = {
      servings: 4,
      ingredients: [
        line({ ingredientId: 1, name: 'Масло', group: 'dairy_eggs', quantity: 125, unit: 'g' }),
        line({ ingredientId: 2, name: 'Дріжджі', group: 'grocery', quantity: 12, unit: 'g' }),
        line({ ingredientId: 3, name: 'Цукор', group: 'grocery', quantity: 4, unit: 'tsp' }),
      ],
    };
    const shown = (servings) =>
      aggregateShoppingList([{ recipe, servings }]).map((item) =>
        formatQuantity(item.quantity, item.unit),
      );
    expect(shown(4)).toEqual(['125 г', '12 г', '4 ч. л.']);
    expect(shown(8)).toEqual(['250 г', '25 г', '2¾ ст. л.']);
    // Суму, переведену в грами через густину, округлюємо вгору, щоб не купити менше:
    // 4 ч. л. цукру (17,04 г) + 85 г = 102,04 г → 110 г (до найближчого кроку було б 100 г)
    const sugar = { ...recipe.ingredients[2], densityGPerMl: 0.852 };
    const sugarGrams = { ...sugar, quantity: 85, unit: 'g' };
    const both = aggregateShoppingList([
      { recipe: { servings: 4, ingredients: [sugar] }, servings: 4 },
      { recipe: { servings: 2, ingredients: [sugarGrams] }, servings: 2 },
    ]);
    expect(both.map((item) => formatQuantity(item.quantity, item.unit))).toEqual(['110 г']);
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
