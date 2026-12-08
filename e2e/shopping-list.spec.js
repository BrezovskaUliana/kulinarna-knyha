import { expect, test } from '@playwright/test';
import { registerViaApi, toast, uniqueSuffix } from './helpers.js';

const RECIPES = [
  { slug: 'syrnyky', added: '«Сирники» на 4 порції додано до списку покупок' },
  { slug: 'olivie', added: '«Олів’є» на 8 порцій додано до списку покупок' },
];

test('a user builds a shopping list from two recipes, ticks an item and gets its PDF', async ({
  page,
}, testInfo) => {
  await registerViaApi(page, testInfo);

  // Два рецепти потрапляють у чернетку зі своїх сторінок
  for (const recipe of RECIPES) {
    await page.goto(`/recipes/${recipe.slug}`);
    await page.getByRole('button', { name: 'До списку покупок' }).click();
    await expect(toast(page, recipe.added)).toBeVisible();
  }

  await page.goto('/shopping-list');
  await expect(
    page.getByRole('list', { name: 'Рецепти в чернетці' }).getByRole('listitem'),
  ).toHaveCount(2);
  const title = `Покупки ${uniqueSuffix(testInfo)}`;
  await page.getByLabel('Назва списку').fill(title);
  await page.getByRole('button', { name: 'Сформувати список' }).click();
  await expect(toast(page, `Список «${title}» готовий`)).toBeVisible();
  await expect(page).toHaveURL(/\/shopping-list\?list=\d+$/);

  // Позначка «куплено» зберігається на сервері й лишається після перезавантаження
  const sheet = page.getByRole('article', { name: title });
  const item = sheet.getByRole('checkbox', { name: 'картопля 4 шт.' });
  const progress = sheet.getByText(/^\d+ з \d+ куплено$/);
  await expect(progress).toHaveText('0 з 16 куплено');
  await expect(item).not.toBeChecked();

  const saved = page.waitForResponse((response) => response.request().method() === 'PATCH');
  await item.check();
  expect((await saved).status()).toBe(200);
  await expect(progress).toHaveText('1 з 16 куплено');

  await page.reload();
  await expect(item).toBeChecked();
  await expect(progress).toHaveText('1 з 16 куплено');

  // PDF списку за посиланням зі сторінки
  const pdfUrl = await sheet.getByRole('link', { name: 'PDF' }).getAttribute('href');
  const pdf = await page.request.get(pdfUrl);
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()['content-type']).toContain('application/pdf');
  expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');
});
