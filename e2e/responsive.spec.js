/* global document */
import { expect, test } from '@playwright/test';

// Ключові сторінки і що на них з’являється, коли дані вже завантажено
const PAGES = [
  { path: '/', ready: (page) => page.getByRole('main').getByRole('article').first() },
  { path: '/recipes', ready: (page) => page.getByRole('heading', { name: /^Знайдено/ }) },
  {
    path: '/recipes/borshch-ukrainskyi',
    ready: (page) => page.getByRole('heading', { level: 1, name: 'Борщ український' }),
  },
  { path: '/what-to-cook', ready: (page) => page.getByRole('button', { name: 'картопля' }) },
  {
    path: '/shopping-list',
    ready: (page) => page.getByText('Збережені списки з’являться після входу'),
  },
  { path: '/login', ready: (page) => page.getByRole('heading', { level: 1, name: 'Вхід' }) },
];

test('key pages fit the screen width without horizontal scrolling', async ({ page }) => {
  for (const { path, ready } of PAGES) {
    await page.goto(path);
    await expect(ready(page)).toBeVisible();
    // Застосунок обрізає горизонтальне переповнення, тож без цього перевірка не побачить вміст, що виступає
    await page.addStyleTag({ content: 'html, body { overflow-x: visible !important; }' });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `горизонтальна прокрутка на ${path}`).toBeLessThanOrEqual(0);
  }
});

test('the mobile menu opens, navigates to a section and closes', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('dialog', { name: 'Меню', exact: true });
  await expect(menu).toBeHidden();

  await page.getByRole('button', { name: 'Відкрити меню' }).click();
  await expect(menu).toBeVisible();
  await menu.getByRole('link', { name: /^Що приготувати/ }).click();

  await expect(page).toHaveURL('/what-to-cook');
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: /Що приготувати/ })).toBeVisible();
});
