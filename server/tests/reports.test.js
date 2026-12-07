import { copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { env } from '../src/config/env.js';
import { prisma } from '../src/models/prisma.js';
import { createTestApp, createUser, resetDb, signedInAs } from './helpers.js';
import { createCategory, createIngredient, createRecipe } from './recipeFixtures.js';

const app = createTestApp();

beforeEach(resetDb);

// Тіло PDF-відповіді як Buffer (supertest сам не збирає двійкові відповіді)
function collectBody(res, callback) {
  const chunks = [];
  res.on('data', (chunk) => chunks.push(chunk));
  res.on('end', () => callback(null, Buffer.concat(chunks)));
}

describe('PDF reports', () => {
  it('sends the recipe card for the requested servings as a PDF with the Cyrillic font embedded', async () => {
    const author = await createUser();
    const category = await createCategory({ name: 'Супи' });
    const beet = await createIngredient({ name: 'Буряк', group: 'vegetables' });
    // Лавровий лист у штуках без маси штуки не переводиться в грами
    const bayLeaf = await createIngredient({ name: 'Лавровий лист', unitKind: 'PIECE' });
    // Фото з даних seed у тестовій папці завантажень
    copyFileSync(
      fileURLToPath(new URL('../prisma/seed-data/images/borshch-ukrainskyi.jpg', import.meta.url)),
      path.join(env.uploadDir, 'borshch.jpg'),
    );
    const recipe = await createRecipe({
      author,
      category,
      title: 'Борщ (пісний)',
      slug: 'borshch-pisnyi',
      imageUrl: '/uploads/borshch.jpg',
      imageCredit: 'Фото: автор',
      ingredients: [
        { ingredient: beet, quantity: 300, unit: 'g', note: 'середній' },
        { ingredient: bayLeaf, quantity: 1, unit: 'pcs' },
      ],
      steps: ['Наріжте буряк', 'Зваріть борщ'],
    });

    const res = await request(app)
      .get(`/api/recipes/${recipe.slug}/pdf`)
      .query({ servings: 6 })
      .buffer(true)
      .parse(collectBody);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('application/pdf');
    expect(res.headers['content-disposition']).toBe(
      'attachment; filename="borshch-pisnyi.pdf"; filename*=UTF-8\'\'%D0%91%D0%BE%D1%80%D1%89%20%28%D0%BF%D1%96%D1%81%D0%BD%D0%B8%D0%B9%29.pdf',
    );
    expect(res.body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(res.body.includes('DejaVuSans')).toBe(true);
    expect(res.body.includes('/Subtype /Image')).toBe(true);
  });

  it('sends the shopping list PDF to its owner and 404 to another user', async () => {
    const owner = await createUser();
    const stranger = await createUser();
    const category = await createCategory();
    const recipe = await createRecipe({ author: owner, category, title: 'Деруни' });
    const list = await prisma.shoppingList.create({
      data: {
        userId: owner.id,
        title: 'Покупки',
        recipes: { create: [{ recipeId: recipe.id, servings: 4 }] },
        items: {
          create: [
            { name: 'картопля', group: 'vegetables', quantity: 1, unit: 'kg', position: 1 },
            { name: 'сіль', group: 'spices', quantity: null, unit: 'to_taste', position: 2 },
            {
              name: 'олія',
              group: 'oils_fats',
              quantity: 3,
              unit: 'tbsp',
              position: 3,
              checked: true,
            },
          ],
        },
      },
    });

    const own = await signedInAs(owner)
      .get(`/api/shopping-lists/${list.id}/pdf`)
      .buffer(true)
      .parse(collectBody);

    expect(own.status).toBe(200);
    expect(own.headers['content-type']).toBe('application/pdf');
    expect(own.headers['content-disposition']).toBe(
      `attachment; filename="shopping-list-${list.id}.pdf"; filename*=UTF-8''%D0%9F%D0%BE%D0%BA%D1%83%D0%BF%D0%BA%D0%B8.pdf`,
    );
    expect(own.body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(own.body.includes('DejaVuSans')).toBe(true);

    const other = await signedInAs(stranger).get(`/api/shopping-lists/${list.id}/pdf`);
    expect(other.status).toBe(404);
    expect(other.body.error).toMatchObject({ status: 404, code: 'NOT_FOUND' });
  });
});
