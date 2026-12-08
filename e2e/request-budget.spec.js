import { expect, test } from '@playwright/test';
import { toast } from './helpers.js';

test.skip(
  ({ browserName }) => browserName !== 'chromium',
  'Бюджет запитів міряємо в одному браузері — Chromium',
);

// Resource Timing відрізняє запити, що пішли в мережу (разом з відповіддю 304), від звернень до
// кешу браузера (transferSize 0): до сервера доходять лише мережеві запити
const countRequests = (page) =>
  page.evaluate(
    () =>
      [
        ...performance.getEntriesByType('navigation'),
        ...performance.getEntriesByType('resource'),
      ].filter((entry) => entry.transferSize > 0 && !entry.name.startsWith('data:')).length,
  );

// Чекає, доки лічильник перестане рости: два однакові виміри з паузою 500 мс
async function settle(page) {
  await page.waitForLoadState('networkidle');
  let last = -1;
  await expect
    .poll(
      async () => {
        const now = await countRequests(page);
        const stable = now === last;
        last = now;
        return stable;
      },
      { intervals: [500], timeout: 10_000 },
    )
    .toBe(true);
  return last;
}

function report(testInfo, numbers) {
  testInfo.annotations.push({ type: 'requests', description: JSON.stringify(numbers) });
  console.log(`${testInfo.title}: ${JSON.stringify(numbers)}`);
}

const heading = (page, name) => page.getByRole('heading', { level: 1, name });
const HOME_TITLE = 'Готуй так, щоб аж шкварчало!';

test.beforeEach(({ page }) =>
  page.addInitScript(() => performance.setResourceTimingBufferSize(1000)),
);

test('a cold first visit to the home page makes at most 30 network requests', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  await expect(heading(page, HOME_TITLE)).toBeVisible();
  const requests = await settle(page);

  report(testInfo, { requests });
  expect(requests).toBeLessThanOrEqual(30);
});

test('a one-minute human-like session makes at most 70 network requests', async ({
  page,
}, testInfo) => {
  // Бюджет сесії в 60 с перевіряє твердження, тож тесту потрібен запас часу понад нього
  test.setTimeout(90_000);
  const header = page.getByRole('banner');
  const nav = header.getByRole('navigation', { name: 'Основна навігація' });
  const steps = {};
  const started = Date.now();
  // Клік по посиланню, заголовок нової сторінки, потім сумарний лічильник кроку
  const open = async (link, title, step) => {
    await link.click();
    await expect(heading(page, title)).toBeVisible();
    steps[step] = await settle(page);
  };

  await page.goto('/');
  await expect(heading(page, HOME_TITLE)).toBeVisible();
  steps.home = await settle(page);

  await open(nav.getByRole('link', { name: /^Каталог/ }), 'Каталог рецептів', 'catalog');
  const card = page.getByRole('article').first().getByRole('heading').getByRole('link');
  await open(card, await card.innerText(), 'recipe');

  await header.getByRole('link', { name: 'Увійти' }).click();
  await expect(heading(page, 'Вхід')).toBeVisible();
  await page.getByLabel('Електронна пошта').fill('olena.koval@example.com');
  await page.getByLabel(/^Пароль/).fill('Olena2026');
  await page.getByRole('button', { name: 'Увійти', exact: true }).click();
  await expect(toast(page, 'З поверненням, Олена Коваль!')).toBeVisible();
  steps.login = await settle(page);

  await open(nav.getByRole('link', { name: /^Обране/ }), 'Обране', 'favorites');
  await open(nav.getByRole('link', { name: /^Що приготувати/ }), /Що приготувати/, 'what-to-cook');
  await header.getByRole('button', { name: /меню користувача/ }).click();
  await open(header.getByRole('link', { name: 'Мій профіль' }), 'Олена Коваль', 'profile');
  await open(nav.getByRole('link', { name: /^Список покупок/ }), /Список покупок/, 'shopping-list');

  // Перезавантаження обнуляє буфер Resource Timing, тож підсумок складаємо з двох частин
  const beforeReload = steps['shopping-list'];
  await page.reload();
  await expect(heading(page, /Список покупок/)).toBeVisible();
  const total = beforeReload + (await settle(page));
  const elapsed = Date.now() - started;

  report(testInfo, { total, elapsed, steps });
  expect(total).toBeLessThanOrEqual(70);
  expect(elapsed).toBeLessThan(60_000);
});
