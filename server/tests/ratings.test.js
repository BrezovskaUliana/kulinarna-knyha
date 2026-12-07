import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/models/prisma.js';
import { createTestApp, createUser, resetDb, signedInAs } from './helpers.js';
import { createCategory, createRecipe } from './recipeFixtures.js';

const app = createTestApp();

beforeEach(resetDb);

// Середня оцінка й кількість оцінок, збережені в рядку рецепта
function storedRating(recipe) {
  return prisma.recipe.findUnique({
    where: { id: recipe.id },
    select: { ratingAvg: true, ratingCount: true },
  });
}

describe('recipe ratings and profile lists', () => {
  it('keeps one rating per user and recomputes the recipe average on every change', async () => {
    const author = await createUser();
    const first = await createUser();
    const second = await createUser();
    const recipe = await createRecipe({ author, category: await createCategory() });
    const url = `/api/recipes/${recipe.id}/rating`;

    await signedInAs(first).put(url).send({ value: 4 });
    const rated = await signedInAs(second).put(url).send({ value: 5 });
    expect(rated.body).toMatchObject({ ratingAvg: 4.5, ratingCount: 2 });

    const changed = await signedInAs(second).put(url).send({ value: 3, comment: 'Пересолено' });
    expect(changed.status).toBe(200);
    expect(changed.body).toEqual({
      ratingAvg: 3.5,
      ratingCount: 2,
      myRating: { value: 3, comment: 'Пересолено' },
    });
    expect(await prisma.rating.count({ where: { userId: second.id } })).toBe(1);
    expect(await storedRating(recipe)).toEqual({ ratingAvg: 3.5, ratingCount: 2 });

    const removed = await signedInAs(second).delete(url);
    expect(removed.status).toBe(204);
    expect(await storedRating(recipe)).toEqual({ ratingAvg: 4, ratingCount: 1 });
  });

  it('answers 404 to a stranger removing a rating from an unpublished recipe and 409 to an admin rating it', async () => {
    const author = await createUser();
    const admin = await createUser({ role: 'ADMIN' });
    const recipe = await createRecipe({
      author,
      category: await createCategory(),
      status: 'PENDING',
    });
    const url = `/api/recipes/${recipe.id}/rating`;

    const stranger = await signedInAs(await createUser()).delete(url);

    expect(stranger.status).toBe(404);
    expect(stranger.body.error).toMatchObject({ status: 404, code: 'NOT_FOUND' });
    expect((await signedInAs(admin).delete(url)).status).toBe(204);
    const adminRating = await signedInAs(admin).put(url).send({ value: 5 });
    expect(adminRating.body.error).toMatchObject({ status: 409, code: 'CONFLICT' });
  });

  it('refuses to let the author rate their own recipe', async () => {
    const author = await createUser();
    const recipe = await createRecipe({ author, category: await createCategory() });

    const res = await signedInAs(author).put(`/api/recipes/${recipe.id}/rating`).send({ value: 5 });

    expect(res.status).toBe(403);
    expect(res.body.error).toMatchObject({ status: 403, code: 'OWN_RECIPE' });
    expect(await prisma.rating.count()).toBe(0);
  });

  it('lists a recipe’s ratings to a guest newest first with the rater’s name and page fields', async () => {
    const author = await createUser();
    const recipe = await createRecipe({ author, category: await createCategory() });
    const olena = await createUser({ name: 'Олена' });
    const petro = await createUser({ name: 'Петро' });
    const ivan = await createUser({ name: 'Іван' });
    const rate = (user, value, comment, day) =>
      prisma.rating.create({
        data: { userId: user.id, recipeId: recipe.id, value, comment, createdAt: new Date(day) },
      });
    await rate(olena, 5, 'Дуже смачно', '2026-03-01');
    await rate(petro, 3, null, '2026-03-03');
    await rate(ivan, 4, 'Додав часнику', '2026-03-02');

    const res = await request(app).get(`/api/recipes/${recipe.id}/ratings`).query({ limit: 2 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      items: [
        {
          value: 3,
          comment: null,
          createdAt: '2026-03-03T00:00:00.000Z',
          user: { id: petro.id, name: 'Петро' },
        },
        {
          value: 4,
          comment: 'Додав часнику',
          createdAt: '2026-03-02T00:00:00.000Z',
          user: { id: ivan.id, name: 'Іван' },
        },
      ],
      total: 3,
      page: 1,
      limit: 2,
      pages: 2,
    });
  });

  it('shows the user their own recipes in any status and their ratings with recipe cards', async () => {
    const me = await createUser();
    const other = await createUser({ name: 'Марія' });
    const category = await createCategory();
    await createRecipe({
      author: me,
      category,
      title: 'Борщ',
      createdAt: new Date('2026-02-01'),
    });
    await createRecipe({
      author: me,
      category,
      title: 'Пиріг',
      status: 'PENDING',
      rejectReason: 'Додайте фото',
      createdAt: new Date('2026-02-02'),
    });
    const othersRecipe = await createRecipe({ author: other, category, title: 'Вареники' });
    await prisma.rating.create({
      data: {
        userId: me.id,
        recipeId: othersRecipe.id,
        value: 5,
        comment: 'Смачно',
        updatedAt: new Date('2026-02-03'),
      },
    });

    const recipes = await signedInAs(me).get('/api/users/me/recipes');
    const ratings = await signedInAs(me).get('/api/users/me/ratings');

    expect(recipes.status).toBe(200);
    expect(
      recipes.body.map((recipe) => [recipe.title, recipe.status, recipe.rejectReason]),
    ).toEqual([
      ['Пиріг', 'PENDING', 'Додайте фото'],
      ['Борщ', 'PUBLISHED', null],
    ]);
    expect(ratings.status).toBe(200);
    expect(ratings.body).toEqual([
      {
        value: 5,
        comment: 'Смачно',
        updatedAt: '2026-02-03T00:00:00.000Z',
        recipe: expect.objectContaining({
          id: othersRecipe.id,
          title: 'Вареники',
          author: { id: other.id, name: 'Марія' },
        }),
      },
    ]);
  });
});
