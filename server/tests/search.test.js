import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/models/prisma.js';
import { createTestApp, createUser, resetDb, signedInAs } from './helpers.js';
import { createCategory, createIngredient, createRecipe } from './recipeFixtures.js';

const app = createTestApp();

beforeEach(resetDb);

describe('recipe search and recipe page', () => {
  it('applies text, category, ingredient, time, calorie and rating filters together and sorts by rating', async () => {
    const author = await createUser();
    const soups = await createCategory({ name: 'Супи', slug: 'soups' });
    const cold = await createCategory({ slug: 'cold-dishes' });
    const carrot = await createIngredient({ name: 'Морква', kcal: 40 });
    const potato = await createIngredient({ name: 'Картопля', kcal: 80 });
    const pork = await createIngredient({ name: 'Свинина', kcal: 250 });
    const peas = await createIngredient({ name: 'Горох', kcal: 300 });
    const cream = await createIngredient({ name: 'Вершки', kcal: 300 });
    const grams = (ingredient, quantity) => ({ ingredient, quantity, unit: 'g' });
    // Оцінка 4 з одним голосом, якщо в рецепті не задано іншу
    const liked = { ratingAvg: 4, ratingCount: 1 };
    const soup = (title, ingredients, fields) =>
      createRecipe({ author, category: soups, title, ingredients, ...liked, ...fields });
    // 300 ккал на дві порції
    const vegetables = [grams(carrot, 250), grams(potato, 250)];
    const carrotSoup = await soup('Суп з морквою', vegetables, { cookMinutes: 30, ratingAvg: 5 });
    const mixed = [grams(carrot, 200), grams(potato, 300)];
    await soup('Овочевий суп', mixed, { ratingAvg: 4.5, ratingCount: 10 });
    // Кожен наступний рецепт не проходить рівно одну умову пошуку
    await soup('Холодний суп', vegetables, { category: cold, ratingAvg: 5, ratingCount: 200 });
    await soup('Овочеве рагу', vegetables);
    await soup('Гороховий суп', [grams(peas, 50), grams(potato, 250)]);
    await soup('Суп зі свининою', [grams(carrot, 100), grams(pork, 100)]);
    // Кожен час не більший за 60 хв, але разом 75
    await soup('Суп з квасолею', vegetables, { prepMinutes: 30, cookMinutes: 45 });
    await soup('Легкий суп', [grams(carrot, 250)]);
    await soup('Вершковий суп', [grams(carrot, 100), grams(cream, 300)]);
    await soup('Суп дня', vegetables, { ratingAvg: 3, ratingCount: 30 });

    const res = await request(app).get('/api/recipes').query({
      q: 'Суп',
      category: 'soups',
      include: carrot.id,
      exclude: pork.id,
      maxTime: 60,
      kcalMin: 100,
      kcalMax: 400,
      minRating: 4,
      sort: 'rating',
    });

    expect(res.status).toBe(200);
    // Оцінки «Холодного супу» з іншої категорії теж входять у середню оцінку по сайту,
    // тому 5 з одним голосом стоїть вище за 4,5 з десятьма
    expect(res.body.items.map((recipe) => [recipe.title, recipe.kcalPerServing])).toEqual([
      ['Суп з морквою', 150],
      ['Овочевий суп', 160],
    ]);
    expect(res.body).toMatchObject({ total: 2, page: 1, limit: 12, pages: 1 });
    expect(res.body.items[0]).toEqual({
      id: carrotSoup.id,
      slug: carrotSoup.slug,
      title: 'Суп з морквою',
      description: 'Опис рецепта',
      imageUrl: null,
      thumbUrl: null,
      imageCredit: null,
      category: { id: soups.id, name: 'Супи', slug: 'soups' },
      difficulty: 'EASY',
      prepMinutes: 10,
      cookMinutes: 30,
      totalMinutes: 40,
      servings: 2,
      kcalPerServing: 150,
      ratingAvg: 5,
      ratingCount: 1,
      status: 'PUBLISHED',
      author: { id: author.id, name: author.name },
      createdAt: carrotSoup.createdAt.toISOString(),
    });
  });

  it('gives cards the reduced copy of a seed photo and none for an uploaded photo', async () => {
    const author = await createUser();
    await createRecipe({ author, imageUrl: '/uploads/seed/deruny.jpg' });
    await createRecipe({ author, imageUrl: '/uploads/5b0e3c2a-9f41-4d7e-8a6b-1c2d3e4f5a6b.jpg' });

    const res = await request(app).get('/api/recipes');

    expect(
      Object.fromEntries(res.body.items.map((item) => [item.imageUrl, item.thumbUrl])),
    ).toEqual({
      '/uploads/seed/deruny.jpg': '/uploads/seed/thumbs/deruny.webp',
      '/uploads/5b0e3c2a-9f41-4d7e-8a6b-1c2d3e4f5a6b.jpg': null,
    });
  });

  it('counts the calories of lines with a known weight and names the rest on the recipe page', async () => {
    const potato = await createIngredient({ name: 'Картопля', kcal: 80 });
    const leaf = await createIngredient({ name: 'Лавровий лист', unitKind: 'PIECE' });
    const ingredients = [
      { ingredient: potato, quantity: 500, unit: 'g' },
      { ingredient: leaf, quantity: 2, unit: 'pcs' },
    ];
    const recipe = await createRecipe({ author: await createUser(), ingredients });

    const search = await request(app).get('/api/recipes').query({ kcalMax: 250 });
    const page = await request(app).get(`/api/recipes/${recipe.id}`);

    // 500 г картоплі по 80 ккал — 400 ккал на 2 порції; маса листка не задана, його не враховано
    expect(search.body.items).toMatchObject([{ id: recipe.id, kcalPerServing: 200 }]);
    expect(page.body.nutrition.unknown).toEqual(['Лавровий лист']);
  });

  it('never lists a pending recipe and shows its page to the author but not to a guest', async () => {
    const author = await createUser();
    const category = await createCategory();
    await createRecipe({ author, category, title: 'Борщ' });
    const pending = await createRecipe({ author, category, title: 'Пиріг', status: 'PENDING' });

    const search = await request(app).get('/api/recipes');
    expect(search.body.items.map((recipe) => recipe.title)).toEqual(['Борщ']);

    const guest = await request(app).get(`/api/recipes/${pending.slug}`);
    expect(guest.status).toBe(404);
    expect(guest.body.error).toMatchObject({ status: 404, code: 'NOT_FOUND' });

    const own = await signedInAs(author).get(`/api/recipes/${pending.slug}`);
    expect(own.status).toBe(200);
    expect(own.body).toMatchObject({ id: pending.id, status: 'PENDING', canEdit: true });
    expect(own.body).toHaveProperty('rejectReason', null);
  });

  it('suggests published recipes by the share of products at hand and lists the missing ones', async () => {
    const author = await createUser();
    const category = await createCategory();
    const egg = await createIngredient({ name: 'Яйце' });
    const milk = await createIngredient({ name: 'Молоко' });
    const flour = await createIngredient({ name: 'Борошно' });
    const sugar = await createIngredient({ name: 'Цукор' });
    const apple = await createIngredient({ name: 'Яблуко' });
    const cook = (title, products, fields) =>
      createRecipe({
        author,
        category,
        title,
        ingredients: products.map((ingredient) => ({ ingredient, quantity: 100, unit: 'g' })),
        ...fields,
      });
    await cook('Яблучний пиріг', [flour, sugar, egg, apple]);
    await cook('Млинці', [egg, milk, flour, sugar]);
    // Є лише третина продуктів — менше за типову половину
    await cook('Печиво', [flour, sugar, apple]);
    const omelet = await cook('Омлет', [egg, milk]);
    await cook('Омлет з сиром', [egg, milk], { status: 'PENDING' });

    const res = await request(app)
      .get('/api/recipes/what-to-cook')
      .query({ have: `${egg.id},${milk.id},${flour.id}` });

    expect(res.status).toBe(200);
    const ranked = res.body.map((item) => [
      item.recipe.title,
      item.coverage,
      item.missing.map((product) => product.name),
    ]);
    expect(ranked).toEqual([
      ['Омлет', 1, []],
      ['Млинці', 0.75, ['Цукор']],
      ['Яблучний пиріг', 0.5, ['Цукор', 'Яблуко']],
    ]);
    expect(res.body[1]).toMatchObject({
      matched: [
        { id: egg.id, name: 'Яйце' },
        { id: milk.id, name: 'Молоко' },
        { id: flour.id, name: 'Борошно' },
      ],
      missing: [{ id: sugar.id, name: 'Цукор' }],
    });
    expect(res.body[0].recipe).toMatchObject({ id: omelet.id, kcalPerServing: 100 });
  });

  it('returns the recipe page by slug and by id with nutrition and the reader’s own marks, and 400 to an invalid id', async () => {
    const author = await createUser();
    const reader = await createUser();
    const category = await createCategory();
    const egg = await createIngredient({
      name: 'Яйце',
      unitKind: 'PIECE',
      kcal: 150,
      protein: 12,
      fat: 10,
      carbs: 1,
      gramsPerPiece: 50,
    });
    const milk = await createIngredient({
      name: 'Молоко',
      unitKind: 'VOLUME',
      kcal: 60,
      protein: 3,
      fat: 3,
      carbs: 4,
      densityGPerMl: 1.03,
    });
    const recipe = await createRecipe({
      author,
      category,
      ingredients: [
        { ingredient: egg, quantity: 4, unit: 'pcs' },
        { ingredient: milk, quantity: 100, unit: 'ml', note: 'тепле' },
      ],
      steps: [],
    });
    // Кроки додано не по порядку: на сторінці рецепта їх упорядковує position
    await prisma.recipeStep.createMany({
      data: [
        { recipeId: recipe.id, position: 2, text: 'Смажити під кришкою' },
        { recipeId: recipe.id, position: 1, text: 'Збити яйця з молоком' },
      ],
    });
    await prisma.favorite.create({ data: { userId: reader.id, recipeId: recipe.id } });
    await prisma.rating.create({
      data: { userId: reader.id, recipeId: recipe.id, value: 5, comment: 'Смачно' },
    });

    const bySlug = await signedInAs(reader).get(`/api/recipes/${recipe.slug}`);
    const byId = await signedInAs(reader).get(`/api/recipes/${recipe.id}`);

    expect(bySlug.status).toBe(200);
    expect(byId.body).toEqual(bySlug.body);
    // 4 яйця по 50 г і 100 мл молока по 1,03 г/мл (103 г) на 2 порції
    expect(bySlug.body).toMatchObject({
      id: recipe.id,
      kcalPerServing: 181,
      steps: [
        { position: 1, text: 'Збити яйця з молоком' },
        { position: 2, text: 'Смажити під кришкою' },
      ],
      nutrition: {
        total: { kcal: 362, protein: 27.1, fat: 23.1, carbs: 6.1 },
        perServing: { kcal: 181, protein: 13.5, fat: 11.5, carbs: 3.1 },
      },
      isFavorite: true,
      canEdit: false,
    });
    expect(bySlug.body.myRating).toEqual({ value: 5, comment: 'Смачно' });
    expect(bySlug.body).not.toHaveProperty('rejectReason');
    expect(bySlug.body.ingredients[0]).toEqual({
      id: expect.any(Number),
      ingredientId: egg.id,
      name: 'Яйце',
      group: 'other',
      unit: 'pcs',
      quantity: 4,
      note: null,
      position: 1,
      unitKind: 'PIECE',
      kcal: 150,
      protein: 12,
      fat: 10,
      carbs: 1,
      densityGPerMl: null,
      gramsPerPiece: 50,
    });
    expect(bySlug.body.ingredients[1]).toMatchObject({ note: 'тепле', densityGPerMl: 1.03 });
    const invalid = await request(app).get('/api/recipes/0');
    expect(invalid.body.error).toMatchObject({ status: 400, code: 'BAD_REQUEST' });
  });
});
