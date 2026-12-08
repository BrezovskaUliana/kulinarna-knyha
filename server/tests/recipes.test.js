import { randomUUID } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { env } from '../src/config/env.js';
import { prisma } from '../src/models/prisma.js';
import { slugify } from '../src/utils/slugify.js';
import { createCategory, createIngredient, createRecipe, recipeBody } from './recipeFixtures.js';
import { createUser, resetDb, signedInAs } from './helpers.js';

describe('recipe slugs', () => {
  it('turns a Ukrainian title into a slug by the official transliteration', () => {
    expect(slugify('Борщ український')).toBe('borshch-ukrainskyi');
    expect(slugify('Зграя їжаків')).toBe('zghraia-yizhakiv');
    expect(slugify('Пиріг з м’ясом')).toBe('pyrih-z-miasom');
  });
});

describe('creating, editing and deleting recipes', () => {
  let category;
  let ingredient;

  beforeEach(async () => {
    await resetDb();
    category = await createCategory();
    ingredient = await createIngredient();
  });

  function body(overrides) {
    return recipeBody({ categoryId: category.id, ingredientId: ingredient.id, ...overrides });
  }

  it('saves a user recipe for moderation with steps and lines in form order', async () => {
    const user = await createUser();
    const salt = await createIngredient();
    const ingredients = [
      { ingredientId: ingredient.id, quantity: 500, unit: 'g' },
      { ingredientId: salt.id, quantity: null, unit: 'to_taste', note: 'сіль' },
    ];

    const res = await signedInAs(user).post('/api/recipes').send(body({ ingredients }));

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      slug: 'syrnyky-zi-smetanoiu',
      status: 'PENDING',
    });
    const saved = await prisma.recipe.findUnique({
      where: { id: res.body.id },
      include: { steps: { orderBy: { id: 'asc' } }, ingredients: { orderBy: { id: 'asc' } } },
    });
    expect(saved.authorId).toBe(user.id);
    expect(saved.steps.map((step) => [step.position, step.text])).toEqual([
      [1, 'Змішати сир з яйцем і борошном.'],
      [2, 'Обсмажити з двох боків до рум’яної скоринки.'],
    ]);
    expect(saved.ingredients).toMatchObject([
      { position: 1, ingredientId: ingredient.id, quantity: 500, unit: 'g', note: null },
      { position: 2, ingredientId: salt.id, quantity: null, unit: 'to_taste', note: 'сіль' },
    ]);
  });

  it('publishes an admin recipe at once and numbers a repeated slug', async () => {
    const admin = signedInAs(await createUser({ role: 'ADMIN' }));

    const first = await admin.post('/api/recipes').send(body());
    const second = await admin.post('/api/recipes').send(body());

    expect(first.body).toMatchObject({ slug: 'syrnyky-zi-smetanoiu', status: 'PUBLISHED' });
    expect(second.status).toBe(201);
    expect(second.body).toMatchObject({ slug: 'syrnyky-zi-smetanoiu-2', status: 'PUBLISHED' });
  });

  it('numbers a slug of digits only, so it is not read as a recipe id', async () => {
    const res = await signedInAs(await createUser())
      .post('/api/recipes')
      .send(body({ title: '2024' }));

    expect(res.body).toMatchObject({ slug: '2024-2', status: 'PENDING' });
  });

  it('rejects an invalid recipe and names the fields to fix', async () => {
    const user = await createUser();

    const res = await signedInAs(user)
      .post('/api/recipes')
      .send(body({ title: '', steps: [] }));

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((detail) => detail.path)).toEqual(
      expect.arrayContaining(['title', 'steps']),
    );
    expect(await prisma.recipe.count()).toBe(0);
  });

  it('hides someone else’s unpublished recipe from editing like a missing one and forbids editing a published one', async () => {
    const author = await createUser();
    const published = await createRecipe({ author, category, ingredient });
    const pending = await createRecipe({ author, category, ingredient, status: 'PENDING' });
    const stranger = signedInAs(await createUser());

    const statuses = [
      await stranger.patch(`/api/recipes/${pending.id}`).send(body()),
      await stranger.delete(`/api/recipes/${pending.id}`),
      await stranger.patch(`/api/recipes/${published.id}`).send(body()),
      await stranger.delete(`/api/recipes/${published.id}`),
    ].map((res) => res.status);

    expect(statuses).toEqual([404, 404, 403, 403]);
    expect(await prisma.recipe.findMany({ orderBy: { id: 'asc' } })).toEqual([published, pending]);
  });

  it('sends the author’s edit of a published recipe back to moderation', async () => {
    const author = await createUser();
    const recipe = await createRecipe({
      author,
      category,
      ingredient,
      rejectReason: 'Додайте фото',
    });

    const res = await signedInAs(author)
      .patch(`/api/recipes/${recipe.id}`)
      .send(body({ steps: [{ text: 'Запекти в духовці 25 хвилин.' }] }));

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: recipe.id, slug: recipe.slug, status: 'PENDING' });
    const saved = await prisma.recipe.findUnique({
      where: { id: recipe.id },
      include: { steps: true },
    });
    expect(saved).toMatchObject({
      title: 'Сирники зі сметаною',
      slug: recipe.slug,
      rejectReason: null,
    });
    expect(saved.steps).toMatchObject([{ position: 1, text: 'Запекти в духовці 25 хвилин.' }]);
  });

  it('deletes the author’s recipe together with its uploaded photo', async () => {
    const author = await createUser();
    const fileName = `${randomUUID()}.jpg`;
    const filePath = path.join(env.uploadDir, fileName);
    writeFileSync(filePath, 'photo');
    const recipe = await createRecipe({
      author,
      category,
      ingredient,
      imageUrl: `/uploads/${fileName}`,
    });

    const res = await signedInAs(author).delete(`/api/recipes/${recipe.id}`);

    expect(res.status).toBe(204);
    expect(await prisma.recipe.findUnique({ where: { id: recipe.id } })).toBeNull();
    expect(existsSync(filePath)).toBe(false);
  });
});
