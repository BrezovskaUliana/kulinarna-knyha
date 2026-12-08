import { describe, it, expect } from 'vitest';
import { emailSchema, passwordSchema } from '../src/schemas/auth.js';
import { recipeInputSchema } from '../src/schemas/recipe.js';
import { searchQuerySchema, whatToCookQuerySchema } from '../src/schemas/query.js';

// Помилки перевірки у вигляді пар [шлях, повідомлення]; [] — даних без помилок
function issues(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return [];
  return result.error.issues.map((issue) => [issue.path.join('.'), issue.message]);
}

describe('passwordSchema', () => {
  it('rejects a short, a digitless and a letterless password with separate messages', () => {
    expect(issues(passwordSchema, 'abc1234')).toEqual([
      ['', 'Пароль має містити щонайменше 8 символів'],
    ]);
    expect(issues(passwordSchema, 'password')).toEqual([
      ['', 'Пароль має містити хоча б одну цифру'],
    ]);
    expect(issues(passwordSchema, '12345678')).toEqual([
      ['', 'Пароль має містити хоча б одну літеру'],
    ]);
    expect(passwordSchema.parse('пароль123')).toBe('пароль123');
    // 41 символ, але 81 байт: bcrypt бачить лише перші 72
    expect(issues(passwordSchema, 'п'.repeat(40) + '1')).toEqual([
      [
        '',
        'Пароль задовгий: не більше 72 байтів (приблизно 36 кириличних або 72 латинські символи)',
      ],
    ]);
  });
});

describe('emailSchema', () => {
  it('trims and lowercases the address and rejects a malformed one', () => {
    expect(emailSchema.parse(' Olena@Example.COM ')).toBe('olena@example.com');
    expect(issues(emailSchema, 'not-an-email')).toEqual([
      ['', 'Неправильна адреса електронної пошти'],
    ]);
  });
});

describe('recipeInputSchema', () => {
  const recipe = {
    title: ' Борщ ',
    servings: 4,
    prepMinutes: 20,
    cookMinutes: 90,
    difficulty: 'MEDIUM',
    categoryId: 1,
    ingredients: [
      { ingredientId: 1, quantity: 500, unit: 'g' },
      { ingredientId: 2, quantity: 2, unit: 'to_taste', note: '' },
    ],
    steps: [{ text: 'Зварити бульйон' }],
    status: 'PUBLISHED',
  };

  it('strips unknown keys, nulls a to-taste quantity and reports errors by field path', () => {
    const parsed = recipeInputSchema.parse(recipe);
    expect(parsed).not.toHaveProperty('status');
    expect(parsed.title).toBe('Борщ');
    expect(parsed.description).toBe('');
    expect(parsed.ingredients[1]).toEqual({ ingredientId: 2, quantity: null, unit: 'to_taste' });

    const invalid = {
      ...recipe,
      servings: 0,
      ingredients: [recipe.ingredients[1], { ingredientId: 3, quantity: null, unit: 'g' }],
      steps: [],
    };
    expect(issues(recipeInputSchema, invalid)).toEqual([
      ['servings', 'Вкажіть ціле число від 1 до 50'],
      ['ingredients.1.quantity', 'Вкажіть кількість'],
      ['steps', 'Додайте хоча б один крок'],
    ]);

    // Сервер повертає порожні поля як null
    const withNullNote = {
      ...recipe,
      ingredients: [{ ingredientId: 1, quantity: 500, unit: 'g', note: null }],
    };
    expect(recipeInputSchema.parse(withNullNote).ingredients[0]).toEqual({
      ingredientId: 1,
      quantity: 500,
      unit: 'g',
    });
    // Фото демонстраційних рецептів лежать у /uploads/seed/; інші підпапки, «..» і посилання http(s) не проходять
    expect(
      issues(recipeInputSchema, { ...recipe, imageUrl: '/uploads/seed/borshch-ukrainskyi.jpg' }),
    ).toEqual([]);
    for (const imageUrl of [
      '/uploads/%2e%2e/%2e%2e/server/.env',
      '/uploads/seed/../x',
      '/uploads/other/x.jpg',
      'https://example.com/photo.jpg',
    ]) {
      expect(issues(recipeInputSchema, { ...recipe, imageUrl })).toEqual([
        ['imageUrl', 'Вкажіть шлях до завантаженого зображення'],
      ]);
    }
  });

  it('accepts quantities from 0.001 with up to three decimals and rejects finer ones', () => {
    const withQuantity = (quantity) => ({
      ...recipe,
      ingredients: [{ ingredientId: 1, quantity, unit: 'g' }],
    });
    expect([0.0001, 0.125, 1.2345].map((q) => issues(recipeInputSchema, withQuantity(q)))).toEqual([
      [['ingredients.0.quantity', 'Кількість має бути не меншою за 0,001']],
      [],
      [['ingredients.0.quantity', 'Не більше трьох знаків після коми']],
    ]);
  });
});

describe('searchQuerySchema', () => {
  it('turns query strings into typed criteria with defaults and rejects a non-numeric id', () => {
    const query = {
      q: '  борщ ',
      include: '3,5',
      exclude: ['7'],
      difficulty: 'EASY,HARD',
      maxTime: '45',
      kcalMin: '',
      page: '2',
    };
    expect(searchQuerySchema.parse(query)).toStrictEqual({
      q: 'борщ',
      include: [3, 5],
      exclude: [7],
      maxTime: 45,
      difficulty: ['EASY', 'HARD'],
      sort: 'relevance',
      page: 2,
      limit: 12,
    });
    expect(issues(searchQuerySchema, { include: '3,x' })).toEqual([
      ['include.1', 'Неправильний ідентифікатор продукту'],
    ]);
  });
});

describe('whatToCookQuerySchema', () => {
  it('parses the product list with the default coverage and requires at least one product', () => {
    expect(whatToCookQuerySchema.parse({ have: '1,2' })).toStrictEqual({
      have: [1, 2],
      minCoverage: 0.5,
    });
    expect(issues(whatToCookQuerySchema, { have: '' })).toEqual([
      ['have', 'Оберіть хоча б один продукт'],
    ]);
  });
});
