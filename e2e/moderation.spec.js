import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { ADMIN, loginViaApi, registerViaApi, toast, uniqueSuffix } from './helpers.js';

// Справжнє фото з демо-даних
const PHOTO = fileURLToPath(
  new URL('../server/prisma/seed-data/images/borshch-ukrainskyi.jpg', import.meta.url),
);

test('a user submits a recipe with a photo and the administrator publishes it to the catalog', async ({
  page,
  browser,
}, testInfo) => {
  await registerViaApi(page, testInfo);
  const title = `Салат перевірки ${uniqueSuffix(testInfo)}`;

  // Користувач заповнює форму нового рецепта
  await page.goto('/recipes/new');
  await page.getByLabel('Назва').fill(title);
  await page.getByLabel('Категорія').selectOption({ label: 'Салати' });
  // Радіокнопка складності схована, людина клацає по видимій «пігулці» — її підпису
  const easy = page.getByRole('radio', { name: 'Легко' });
  await page.locator('label', { has: easy }).click();
  await expect(easy).toBeChecked();
  await page.getByLabel('Підготовка').fill('10');
  await page.getByLabel('Приготування').fill('5');
  await page.getByRole('combobox', { name: 'Інгредієнт 1' }).fill('огірки');
  await page.getByRole('option', { name: /^огірки овочі/ }).click();
  await page.getByLabel('Кількість, рядок 1').fill('2');
  await page
    .getByRole('textbox', { name: 'Крок 1' })
    .fill('Наріжте огірки кружальцями, посоліть і перемішайте.');

  // Фото завантажується одразу після вибору файлу
  await page.locator('#recipe-photo').setInputFiles(PHOTO);
  const formPhoto = page.getByRole('img', { name: 'Фото страви' });
  await expect(formPhoto).toBeVisible();
  await expect(formPhoto).toHaveAttribute('src', /^\/uploads\//);

  await page.getByRole('button', { name: 'Надіслати на модерацію' }).click();
  await expect(toast(page, 'Рецепт надіслано на модерацію')).toBeVisible();

  // Сторінка рецепта: статус «На модерації» і щойно завантажене фото, а не фото з демо-даних
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.getByText('На модерації', { exact: true })).toBeVisible();
  const photo = page.getByRole('img', { name: title, exact: true });
  await expect(photo).toHaveAttribute('src', /^\/uploads\/(?!seed\/)[^/]+\.jpg$/);
  await expect
    .poll(() => photo.evaluate((img) => img.complete && img.naturalWidth))
    .toBeGreaterThan(0);

  // Адміністратор в окремому контексті браузера публікує саме цей рецепт
  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  await loginViaApi(adminPage, ADMIN);
  await adminPage.goto('/admin?tab=moderation');
  const row = adminPage.getByRole('row').filter({ hasText: title });
  await row.getByRole('button', { name: 'Опублікувати' }).click();
  await expect(toast(adminPage, `Рецепт «${title}» опубліковано`)).toBeVisible();
  await adminContext.close();

  // Тепер рецепт знаходить пошук каталогу
  await page.goto('/recipes');
  const search = page.getByRole('search', { name: 'Пошук рецептів' });
  await search.getByRole('searchbox').fill(title);
  await search.getByRole('button', { name: 'Знайти' }).click();
  await expect(page.getByRole('article').getByRole('link', { name: title })).toBeVisible();
});
