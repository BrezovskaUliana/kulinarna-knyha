import { describe, it, expect } from 'vitest';
import { calcNutrition } from '../src/nutrition.js';

// Рядок рецепта; поля, не важливі для перевірки, мають типові значення
function line(fields) {
  return {
    group: 'other',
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

describe('калорійність і БЖВ рецепта', () => {
  it('сумує інгредієнти за масою і ділить суму на кількість порцій', () => {
    const lines = [
      line({
        ingredientId: 1,
        name: 'Філе куряче',
        quantity: 300,
        unit: 'g',
        kcal: 110,
        protein: 23,
        fat: 1.2,
      }),
      line({
        ingredientId: 2,
        name: 'Рис',
        quantity: 0.2,
        unit: 'kg',
        kcal: 344,
        protein: 7,
        fat: 0.6,
        carbs: 78,
      }),
    ];
    expect(calcNutrition(lines, 3)).toEqual({
      total: { kcal: 1018, protein: 83, fat: 4.8, carbs: 156 },
      perServing: { kcal: 339, protein: 27.7, fat: 1.6, carbs: 52 },
      unknown: [],
    });
  });

  it('рахує штучний інгредієнт через масу однієї штуки', () => {
    const egg = {
      kcal: 157,
      protein: 12.7,
      fat: 10.9,
      carbs: 0.7,
      gramsPerPiece: 50,
      unitKind: 'PIECE',
    };
    const result = calcNutrition(
      [line({ ingredientId: 3, name: 'Яйце куряче', quantity: 2, unit: 'pcs', ...egg })],
      1,
    );
    expect(result.total).toEqual({ kcal: 157, protein: 12.7, fat: 10.9, carbs: 0.7 });
    expect(result.unknown).toEqual([]);
  });

  it('рахує інгредієнт за об’ємом через його густину', () => {
    const oil = { kcal: 899, fat: 99.9, densityGPerMl: 0.92, unitKind: 'VOLUME' };
    const result = calcNutrition(
      [line({ ingredientId: 4, name: 'Олія', quantity: 2, unit: 'tbsp', ...oil })],
      1,
    );
    expect(result.total).toEqual({ kcal: 248, protein: 0, fat: 27.6, carbs: 0 });
  });

  it('без густини бере 1 г/мл лише для напоїв, інший продукт пропускає і додає в unknown', () => {
    const juice = {
      kcal: 45,
      protein: 0.7,
      fat: 0.2,
      carbs: 10.4,
      group: 'drinks',
      unitKind: 'VOLUME',
    };
    const oil = { ingredientId: 5, name: 'Олія оливкова', kcal: 884, fat: 100, group: 'oils_fats' };
    const lines = [
      line({ ingredientId: 6, name: 'Сік апельсиновий', quantity: 200, unit: 'ml', ...juice }),
      line({ ...oil, quantity: 1, unit: 'tbsp' }),
      line({ ...oil, quantity: 1, unit: 'tsp' }),
    ];
    const result = calcNutrition(lines, 1);
    expect(result.total).toEqual({ kcal: 90, protein: 1.4, fat: 0.4, carbs: 20.8 });
    expect(result.unknown).toEqual([{ ingredientId: 5, name: 'Олія оливкова' }]);
  });

  it('інгредієнт «за смаком» нічого не додає і не потрапляє в unknown', () => {
    const lines = [
      line({ ingredientId: 7, name: 'Сіль', group: 'spices', quantity: null, unit: 'to_taste' }),
    ];
    const zero = { kcal: 0, protein: 0, fat: 0, carbs: 0 };
    expect(calcNutrition(lines, 2)).toEqual({ total: zero, perServing: zero, unknown: [] });
  });
});
