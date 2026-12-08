import { describe, it, expect } from 'vitest';
import { formatQuantity, scaleIngredients } from '../src/scaling.js';

// Як сторінка показує кількість, що вийшла після перерахунку порцій: половину її
// перераховуємо з 1 на 2 порції (множення на 2 точне, тож до округлення це саме quantity)
function shownAfterScaling(quantity, unit) {
  const [line] = scaleIngredients([{ quantity: quantity / 2, unit }], 1, 2);
  return formatQuantity(line.quantity, line.unit);
}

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

  it('на тих самих порціях показує кількості, як їх записав автор, а перераховані округлює', () => {
    const lines = [
      { ingredientId: 1, name: 'Масло вершкове', quantity: 125, unit: 'g' },
      { ingredientId: 2, name: 'Дріжджі сухі', quantity: 12, unit: 'g' },
      { ingredientId: 3, name: 'Цукор', quantity: 4, unit: 'tsp' },
    ];
    const shown = (scaled) => scaled.map((line) => formatQuantity(line.quantity, line.unit));
    expect(shown(scaleIngredients(lines, 4, 4))).toEqual(['125 г', '12 г', '4 ч. л.']);
    expect(shown(scaleIngredients(lines, 4, 6))).toEqual(['190 г', '20 г', '2 ст. л.']);
  });

  it('переводить грами в кілограми від 1000 г, якщо вистачає двох знаків після коми, і кілограми в грами менше 1 кг', () => {
    expect(formatQuantity(1500, 'g')).toBe('1,5 кг');
    expect([formatQuantity(1001, 'g'), formatQuantity(1250, 'g')]).toEqual(['1001 г', '1,25 кг']);
    expect(formatQuantity(0.4, 'kg')).toBe('400 г');
    expect(shownAfterScaling(999, 'g')).toBe('1 кг');
  });

  it('округлює ложки й склянки до ¼ зі знаком дробу, а від 3 ч. л. переходить на ст. л.', () => {
    expect(shownAfterScaling(0.3, 'tsp')).toBe('¼ ч. л.');
    expect(shownAfterScaling(1.6, 'tbsp')).toBe('1½ ст. л.');
    expect(shownAfterScaling(0.7, 'cup')).toBe('¾ скл.');
    expect(formatQuantity(4.5, 'tsp')).toBe('1½ ст. л.');
    expect(shownAfterScaling(2.9, 'tsp')).toBe('1 ст. л.');
  });

  it('округлює штуки до ½ менше трьох і до цілих від трьох', () => {
    expect(shownAfterScaling(1.3, 'pcs')).toBe('1½ шт.');
    expect(shownAfterScaling(3.4, 'pcs')).toBe('3 шт.');
  });
});
