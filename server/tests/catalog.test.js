import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createCategory, createIngredient, createRecipe } from './recipeFixtures.js';
import { createTestApp, createUser, resetDb, signedInAs } from './helpers.js';

const app = createTestApp();

const ingredientBody = {
  name: 'Гречка',
  group: 'grains_flour',
  unitKind: 'MASS',
  kcal: 313,
  protein: 12.6,
  fat: 3.3,
  carbs: 62.1,
};

let admin;

beforeEach(async () => {
  await resetDb();
  admin = signedInAs(await createUser({ role: 'ADMIN' }));
});

describe('categories', () => {
  it('lists categories by sortOrder with the count of published recipes only', async () => {
    const author = await createUser();
    await createCategory({ name: 'Десерти', sortOrder: 5 });
    const first = await createCategory({ name: 'Супи', sortOrder: 1 });
    await createRecipe({ author, category: first, status: 'PUBLISHED' });
    await createRecipe({ author, category: first, status: 'PENDING' });

    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(200);
    expect(res.body.map((c) => [c.name, c.recipeCount])).toEqual([
      ['Супи', 1],
      ['Десерти', 0],
    ]);
    expect(res.body[0]).toMatchObject({ id: first.id, slug: first.slug, sortOrder: 1 });
  });

  it('creates a category with a slug and the last sortOrder, and renames it with a new slug', async () => {
    await createCategory({ sortOrder: 7 });

    const created = await admin.post('/api/categories').send({ name: 'Перші страви' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      name: 'Перші страви',
      slug: 'pershi-stravy',
      sortOrder: 8,
      recipeCount: 0,
    });

    const renamed = await admin
      .patch(`/api/categories/${created.body.id}`)
      .send({ name: 'Другі страви' });
    expect(renamed.status).toBe(200);
    expect(renamed.body).toMatchObject({ name: 'Другі страви', slug: 'druhi-stravy' });
  });

  it('refuses to delete a category with recipes and deletes an empty one', async () => {
    const author = await createUser();
    const used = await createCategory();
    await createRecipe({ author, category: used });
    const empty = await createCategory();

    const refused = await admin.delete(`/api/categories/${used.id}`);
    expect(refused.status).toBe(409);
    expect(refused.body.error.code).toBe('CATEGORY_IN_USE');

    const deleted = await admin.delete(`/api/categories/${empty.id}`);
    expect(deleted.status).toBe(204);
  });
});

describe('ingredients', () => {
  it('filters by group and text and sorts names in Ukrainian order', async () => {
    await createIngredient({ name: 'яблуко', group: 'fruits' });
    await createIngredient({ name: 'ізюм', group: 'fruits' });
    await createIngredient({ name: 'цибуля', group: 'vegetables' });

    const byGroup = await request(app).get('/api/ingredients?group=fruits');
    expect(byGroup.body.items.map((i) => i.name)).toEqual(['ізюм', 'яблуко']);

    const byText = await request(app).get('/api/ingredients').query({ q: 'ІЗ' });
    expect(byText.body.items.map((i) => i.name)).toEqual(['ізюм']);
    expect(byText.body.total).toBe(1);

    const byNames = await request(app)
      .get('/api/ingredients')
      .query({ names: 'ЯБЛУКО,Цибуля,банан' });
    expect(byNames.body.items.map((i) => i.name)).toEqual(['цибуля', 'яблуко']);

    const fruitIds = byGroup.body.items.map((i) => i.id).join(',');
    const byIds = await request(app).get('/api/ingredients').query({ ids: fruitIds });
    expect(byIds.body.items.map((i) => i.name)).toEqual(['ізюм', 'яблуко']);

    const invalid = await request(app).get('/api/ingredients?ids=1,abc');
    expect([invalid.status, invalid.body.error.code]).toEqual([400, 'BAD_REQUEST']);
  });

  it('creates an ingredient, edits it and shows the change by id', async () => {
    const created = await admin.post('/api/ingredients').send(ingredientBody);
    expect(created.status).toBe(201);

    const edited = await admin.patch(`/api/ingredients/${created.body.id}`).send({ kcal: 320 });
    expect(edited.status).toBe(200);

    const res = await request(app).get(`/api/ingredients/${created.body.id}`);
    expect(res.body).toMatchObject({ name: 'Гречка', kcal: 320, protein: 12.6 });
  });

  it('refuses to delete an ingredient used in a recipe and deletes an unused one', async () => {
    const author = await createUser();
    const used = await createIngredient();
    await createRecipe({ author, ingredient: used });
    const unused = await createIngredient();

    const refused = await admin.delete(`/api/ingredients/${used.id}`);
    expect(refused.status).toBe(409);
    expect(refused.body.error.code).toBe('INGREDIENT_IN_USE');

    const deleted = await admin.delete(`/api/ingredients/${unused.id}`);
    expect(deleted.status).toBe(204);
  });
});
