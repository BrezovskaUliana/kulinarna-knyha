import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/models/prisma.js';
import { createTestApp, createUser, resetDb, signedInAs } from './helpers.js';
import { createCategory, createRecipe } from './recipeFixtures.js';

const app = createTestApp();

beforeEach(resetDb);

describe('favourite recipes', () => {
  it('keeps a published recipe once however often it is added, refuses an unpublished one, lists newest first and removes it', async () => {
    const author = await createUser();
    const reader = await createUser();
    const category = await createCategory();
    const borshch = await createRecipe({ author, category, title: 'Борщ' });
    const pie = await createRecipe({ author, category, title: 'Пиріг' });
    const pending = await createRecipe({ author, category, status: 'PENDING' });
    // Пиріг додано в обране раніше, хоча його id більший
    await prisma.favorite.create({
      data: { userId: reader.id, recipeId: pie.id, createdAt: new Date('2026-01-01') },
    });
    const client = signedInAs(reader);

    const first = await client.post(`/api/favorites/${borshch.id}`);
    const repeat = await client.post(`/api/favorites/${borshch.id}`);
    expect([first.status, repeat.status]).toEqual([201, 201]);
    expect(await prisma.favorite.count({ where: { recipeId: borshch.id } })).toBe(1);

    const unpublished = await client.post(`/api/favorites/${pending.id}`);
    expect(unpublished.status).toBe(404);
    expect(unpublished.body.error).toMatchObject({
      code: 'NOT_FOUND',
      message: 'Рецепт не знайдено',
    });

    const list = await client.get('/api/favorites');
    expect(list.body.map((recipe) => recipe.title)).toEqual(['Борщ', 'Пиріг']);
    // Картка в обраному така сама, як у каталозі (RecipeSummary)
    const catalog = await request(app).get('/api/recipes');
    expect(list.body[0]).toEqual(catalog.body.items.find((recipe) => recipe.id === borshch.id));

    const removed = await client.delete(`/api/favorites/${borshch.id}`);
    expect(removed.status).toBe(204);
    const after = await client.get('/api/favorites');
    expect(after.body.map((recipe) => recipe.title)).toEqual(['Пиріг']);
  });
});
