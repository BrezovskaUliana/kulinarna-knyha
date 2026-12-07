import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/models/prisma.js';
import { createCategory, createIngredient, createRecipe } from './catalogFixtures.js';
import { createUser, resetDb, signedInAs } from './helpers.js';

beforeEach(resetDb);

const createAdmin = () => createUser({ role: 'ADMIN' });

describe('admin', () => {
  it('forbids the admin section to a regular user', async () => {
    const res = await signedInAs(await createUser()).get('/api/admin/stats');

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('lists only recipes waiting for moderation by default, with author and category', async () => {
    const author = await createUser({ name: 'Петро Іваненко' });
    const category = await createCategory({ name: 'Супи' });
    const pending = await createRecipe({ author, category, status: 'PENDING' });
    await createRecipe({ author, category, status: 'PUBLISHED' });

    const res = await signedInAs(await createAdmin()).get('/api/admin/recipes');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 1, page: 1, limit: 12, pages: 1 });
    expect(res.body.items).toEqual([
      expect.objectContaining({
        id: pending.id,
        status: 'PENDING',
        author: { id: author.id, name: 'Петро Іваненко' },
        category: { id: category.id, name: 'Супи' },
      }),
    ]);
  });

  it('publishes a rejected recipe and clears the reject reason', async () => {
    const recipe = await createRecipe({
      author: await createUser(),
      status: 'REJECTED',
      rejectReason: 'Немає фото',
    });

    const res = await signedInAs(await createAdmin())
      .patch(`/api/admin/recipes/${recipe.id}/status`)
      .send({ status: 'PUBLISHED' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: recipe.id, status: 'PUBLISHED', rejectReason: null });
    const saved = await prisma.recipe.findUnique({ where: { id: recipe.id } });
    expect(saved).toMatchObject({ status: 'PUBLISHED', rejectReason: null });
  });

  it('does not reject a recipe without a reason', async () => {
    const recipe = await createRecipe({ author: await createUser(), status: 'PENDING' });

    const res = await signedInAs(await createAdmin())
      .patch(`/api/admin/recipes/${recipe.id}/status`)
      .send({ status: 'REJECTED' });

    expect(res.status).toBe(422);
    expect(res.body.error.details).toEqual([expect.objectContaining({ path: 'reason' })]);
  });

  it('finds users by name regardless of Cyrillic letter case', async () => {
    const olena = await createUser({ name: 'Олена Коваль' });
    await createUser({ name: 'Петро Іваненко' });

    const res = await signedInAs(await createAdmin()).get('/api/admin/users?q=ОЛЕНА');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.items.map((user) => user.id)).toEqual([olena.id]);
  });

  it('blocks another user, and the block applies to their next request', async () => {
    const user = await createUser();

    const res = await signedInAs(await createAdmin())
      .patch(`/api/admin/users/${user.id}`)
      .send({ isBlocked: true });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      role: 'USER',
      isBlocked: true,
      createdAt: user.createdAt.toISOString(),
    });
    const me = await signedInAs(user).get('/api/auth/me');
    expect(me.status).toBe(403);
    expect(me.body.error.code).toBe('USER_BLOCKED');
  });

  it('does not let an admin block themselves', async () => {
    const admin = await createAdmin();

    const res = await signedInAs(admin)
      .patch(`/api/admin/users/${admin.id}`)
      .send({ isBlocked: true });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CANNOT_MODIFY_SELF');
  });

  it('counts users, recipes per status, ratings, ingredients and categories', async () => {
    const admin = await createAdmin();
    await createAdmin();
    const blocked = await createUser({ isBlocked: true });
    await createUser();
    const category = await createCategory();
    await createCategory();
    const ingredient = await createIngredient();
    const recipe = { author: admin, category, ingredient };
    const published = await createRecipe({ ...recipe, status: 'PUBLISHED' });
    await createRecipe({ ...recipe, status: 'PUBLISHED' });
    await createRecipe({ ...recipe, status: 'PENDING' });
    await prisma.rating.create({ data: { userId: blocked.id, recipeId: published.id, value: 5 } });

    const res = await signedInAs(admin).get('/api/admin/stats');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      users: 4,
      admins: 2,
      blockedUsers: 1,
      recipes: { PUBLISHED: 2, PENDING: 1, REJECTED: 0 },
      ratings: 1,
      ingredients: 1,
      categories: 2,
    });
  });
});
