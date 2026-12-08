import { expect, test } from '@playwright/test';
import { registerViaApi, toast } from './helpers.js';

test('changing servings recalculates ingredient amounts and total calories', async ({ page }) => {
  await page.goto('/recipes/borshch-ukrainskyi');
  await expect(page.getByRole('heading', { level: 1, name: 'Борщ український' })).toBeVisible();
  const pork = page.locator('li', { has: page.getByRole('checkbox', { name: 'свинина' }) });
  const total = page.getByText(/^разом на/);

  // Базовий рецепт на 10 порцій
  await expect(pork.getByText('700 г', { exact: true })).toBeVisible();
  await expect(total).toHaveText('разом на 10 порцій: 3 652 ккал');

  const more = page.getByRole('button', { name: 'Збільшити кількість порцій' });
  await more.click();
  await more.click();

  // 12 порцій: кількості й калорії перераховано в 1,2 раза
  await expect(page.getByText('×1,2 від рецепта')).toBeVisible();
  await expect(pork.getByText('840 г', { exact: true })).toBeVisible();
  await expect(pork.getByText('700 г', { exact: true })).toHaveCount(0);
  await expect(total).toHaveText('разом на 12 порцій: 4 383 ккал');
});

test('a signed-in user adds a recipe to favourites and finds it on the favourites page', async ({
  page,
}, testInfo) => {
  await registerViaApi(page, testInfo);
  await page.goto('/recipes/syrnyky');
  const heart = page.getByRole('button', { name: 'В обране', exact: true });

  await expect(heart).toHaveAttribute('aria-pressed', 'false');
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
  await expect(toast(page, '«Сирники» тепер в обраному')).toBeVisible();

  await page.goto('/favorites');
  await expect(page.getByRole('heading', { level: 1, name: 'Обране' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Сирники', exact: true })).toBeVisible();

  // Деруни додано в обране поза застосунком: при наступному вході сторінка звіряється з сервером
  const deruny = await (await page.request.get('/api/recipes/deruny')).json();
  expect((await page.request.post(`/api/favorites/${deruny.id}`)).status()).toBe(201);
  const nav = page.getByRole('banner').getByRole('navigation', { name: 'Основна навігація' });
  await nav.getByRole('link', { name: /^Каталог/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Каталог рецептів' })).toBeVisible();
  await nav.getByRole('link', { name: /^Обране/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Деруни', exact: true })).toBeVisible();
});

test('a signed-in user rates a recipe and sees the saved rating after a reload', async ({
  page,
}, testInfo) => {
  const user = await registerViaApi(page, testInfo);
  await page.goto('/recipes/deruny');
  const fourStars = page.getByRole('radio', { name: '4 зірки' });

  await expect(fourStars).not.toBeChecked();
  // Сама радіокнопка схована, людина клацає по зірці — її підпису
  await page.locator('label', { has: fourStars }).click();
  await expect(fourStars).toBeChecked();
  await page.getByRole('button', { name: 'Зберегти оцінку' }).click();
  await expect(toast(page, 'Дякуємо! Оцінку збережено')).toBeVisible();

  // Оцінка збережена на сервері: після перезавантаження вона в формі й у списку відгуків
  await page.reload();
  await expect(fourStars).toBeChecked();
  const ownRating = page.getByRole('listitem').filter({ hasText: user.name });
  await expect(ownRating.getByText('Ваш відгук')).toBeVisible();
  await expect(ownRating.getByRole('img', { name: 'Оцінка 4 з 5' })).toBeVisible();
});
