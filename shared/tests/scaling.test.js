import { describe, it, expect } from 'vitest';
import { formatQuantity, scaleIngredients } from '../src/scaling.js';

describe('перерахунок порцій і показ кількості', () => {
  it('з 4 на 6 порцій множить масу й штуки на 1,5, а «за смаком» лишає без змін', () => {
    const lines = [
      { ingredientId: 1, name: 'Борошно пшеничне', quantity: 400, unit: 'g' },
      { ingredientId: 2, name: 'Яйце куряче', quantity: 2, unit: 'pcs' },
      { ingredientId: 3, name: 'Сіль', quantity: null, unit: 'to_taste' },
    ];
    expect(scaleIngredients(lines, 4, 6)).toEqual([
      { ingredientId: 1, name: 'Борошно пшеничне', quantity: 600, unit: 'g' },
      { ingredientId: 2, name: 'Яйце куряче', quantity: 3, unit: 'pcs' },
      { ingredientId: 3, name: 'Сіль', quantity: null, unit: 'to_taste' },
    ]);
    expect(lines[0].quantity).toBe(400);
  });

  it('переводить грами в кілограми від 1000 г і кілограми в грами менше 1 кг', () => {
    expect(formatQuantity(1500, 'g')).toBe('1,5 кг');
    expect(formatQuantity(0.4, 'kg')).toBe('400 г');
    expect(formatQuantity(999, 'g')).toBe('1 кг');
  });

  it('округлює ложки й склянки до ¼ зі знаком дробу, а від 3 ч. л. переходить на ст. л.', () => {
    expect(formatQuantity(0.3, 'tsp')).toBe('¼ ч. л.');
    expect(formatQuantity(1.6, 'tbsp')).toBe('1½ ст. л.');
    expect(formatQuantity(0.7, 'cup')).toBe('¾ скл.');
    expect(formatQuantity(4.5, 'tsp')).toBe('1½ ст. л.');
    expect(formatQuantity(2.9, 'tsp')).toBe('1 ст. л.');
  });

  it('округлює штуки до ½ менше трьох і до цілих від трьох', () => {
    expect(formatQuantity(1.3, 'pcs')).toBe('1½ шт.');
    expect(formatQuantity(3.4, 'pcs')).toBe('3 шт.');
  });
});
