import { expect, test } from '@playwright/test';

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
