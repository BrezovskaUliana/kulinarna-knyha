import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/models/prisma.js';
import { createUser, resetDb, signedInAs } from './helpers.js';
import { createCategory, createIngredient, createRecipe } from './recipeFixtures.js';

beforeEach(resetDb);

// Два рецепти зі спільним борошном: млинці на 2 порції і пиріг на 4
async function createPancakesAndPie(author) {
  const category = await createCategory();
  const flour = await createIngredient({ name: 'Борошно', group: 'grains_flour' });
  const milk = await createIngredient({ name: 'Молоко', group: 'dairy_eggs', unitKind: 'VOLUME' });
  const egg = await createIngredient({ name: 'Яйце', group: 'dairy_eggs', unitKind: 'PIECE' });
  const pancakes = await createRecipe({
    author,
    category,
    title: 'Млинці',
    servings: 2,
    ingredients: [
      { ingredient: flour, quantity: 200, unit: 'g' },
      { ingredient: milk, quantity: 300, unit: 'ml' },
    ],
  });
  const pie = await createRecipe({
    author,
    category,
    title: 'Пиріг',
    servings: 4,
    ingredients: [
      { ingredient: flour, quantity: 300, unit: 'g' },
      { ingredient: egg, quantity: 2, unit: 'pcs' },
    ],
  });
  return { pancakes, pie, flour, milk, egg };
}

// Список покупок власника, створений через API
async function createList(owner) {
  const { pancakes, pie } = await createPancakesAndPie(owner);
  const res = await signedInAs(owner)
    .post('/api/shopping-lists')
    .send({
      recipes: [
        { recipeId: pancakes.id, servings: 2 },
        { recipeId: pie.id, servings: 4 },
      ],
    });
  return res.body;
}

describe('shopping lists', () => {
  it('builds a list from two recipes for the chosen servings and sums the shared ingredient', async () => {
    const user = await createUser();
    const { pancakes, pie, flour, milk, egg } = await createPancakesAndPie(user);

    const res = await signedInAs(user)
      .post('/api/shopping-lists')
      .send({
        recipes: [
          { recipeId: pie.id, servings: 2 },
          { recipeId: pancakes.id, servings: 4 },
        ],
      });

    expect(res.status).toBe(201);
    // Млинці ×2 (4 порції з 2), пиріг ×0,5 (2 порції з 4): борошно 400 + 150 г.
    // Молочні продукти й яйця йдуть перед борошном (порядок груп), у групі — за назвою.
    const item = (ingredient, name, group, quantity, unit, position) => ({
      id: expect.any(Number),
      ingredientId: ingredient.id,
      name,
      group,
      quantity,
      unit,
      checked: false,
      position,
    });
    expect(res.body).toEqual({
      id: expect.any(Number),
      title: expect.stringMatching(/^Список покупок від \d{2}\.\d{2}\.\d{4}$/),
      createdAt: expect.any(String),
      recipes: [
        { recipeId: pancakes.id, title: 'Млинці', slug: pancakes.slug, servings: 4 },
        { recipeId: pie.id, title: 'Пиріг', slug: pie.slug, servings: 2 },
      ],
      items: [
        item(milk, 'Молоко', 'dairy_eggs', 600, 'ml', 1),
        item(egg, 'Яйце', 'dairy_eggs', 1, 'pcs', 2),
        item(flour, 'Борошно', 'grains_flour', 550, 'g', 3),
      ],
    });
  });

  it('names each recipe that is gone or hidden by its place in the request and creates no list', async () => {
    const user = await createUser();
    const { pancakes, pie } = await createPancakesAndPie(user);
    const hidden = await createRecipe({ author: await createUser(), status: 'PENDING' });

    const res = await signedInAs(user)
      .post('/api/shopping-lists')
      .send({
        recipes: [
          { recipeId: pancakes.id, servings: 2 },
          { recipeId: 99999, servings: 2 },
          { recipeId: hidden.id, servings: 2 },
          { recipeId: pie.id, servings: 4 },
        ],
      });

    expect(res.status).toBe(404);
    expect(res.body.error).toEqual({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Рецепти не знайдено',
      details: [
        { path: 'recipes.1.recipeId', message: 'Рецепт не знайдено' },
        { path: 'recipes.2.recipeId', message: 'Рецепт не знайдено' },
      ],
    });
    expect(await prisma.shoppingList.count()).toBe(0);
  });

  it('answers 404 to another user reading the list, checking its item or deleting it, and keeps the list', async () => {
    const owner = await createUser();
    const list = await createList(owner);
    const item = list.items[0];
    const stranger = signedInAs(await createUser());

    const read = await stranger.get(`/api/shopping-lists/${list.id}`);
    const check = await stranger
      .patch(`/api/shopping-lists/${list.id}/items/${item.id}`)
      .send({ checked: true });
    const remove = await stranger.delete(`/api/shopping-lists/${list.id}`);

    expect([read.status, check.status, remove.status]).toEqual([404, 404, 404]);
    expect(read.body.error).toMatchObject({ message: 'Список покупок не знайдено' });
    const stored = await prisma.shoppingListItem.findUnique({
      where: { id: item.id },
      include: { list: true },
    });
    expect(stored).toMatchObject({ checked: false, list: { userId: owner.id } });
  });

  it('shows the owner the list with item counts, checks an item off and deletes the list', async () => {
    const owner = await createUser();
    const list = await createList(owner);
    const client = signedInAs(owner);

    const own = await client.get(`/api/shopping-lists/${list.id}`);
    expect(own.body).toEqual(list);
    const { items, ...summary } = list;
    const before = await client.get('/api/shopping-lists');
    expect(before.body).toEqual([{ ...summary, itemCount: 3, checkedCount: 0 }]);

    const check = await client
      .patch(`/api/shopping-lists/${list.id}/items/${items[1].id}`)
      .send({ checked: true });
    expect(check.body).toEqual({ ...items[1], checked: true });
    const after = await client.get('/api/shopping-lists');
    expect(after.body[0]).toMatchObject({ itemCount: 3, checkedCount: 1 });

    const removed = await client.delete(`/api/shopping-lists/${list.id}`);
    expect(removed.status).toBe(204);
    const gone = await client.get(`/api/shopping-lists/${list.id}`);
    expect(gone.status).toBe(404);
  });
});
