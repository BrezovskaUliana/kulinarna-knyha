import { expect, test } from '@playwright/test';

// Перші страви, легкі, з цибулею серед інгредієнтів, з рейтингом від 4,5, найшвидші першими
const EXPECTED_PARAMS = {
  q: 'цибуля',
  category: 'pershi-stravy',
  difficulty: 'EASY',
  minRating: '4.5',
  sort: 'time',
};

test('search text and filters narrow the catalog and survive a reload', async ({ page }) => {
  await page.goto('/recipes');
  const search = page.getByRole('search', { name: 'Пошук рецептів' });
  const filters = page.getByRole('complementary', { name: 'Фільтри' });
  const categoryChip = filters.getByRole('button', { name: 'Перші страви' });
  const difficultyChip = filters.getByRole('button', { name: 'Легко' });
  const ratingChip = filters.getByRole('button', { name: '4,5+', exact: true });
  const sort = page.getByLabel('Сортування');
  const expectCount = (count) =>
    expect(page.getByRole('heading', { name: /^Знайдено/ }).locator('span')).toHaveText(
      String(count),
    );

  await search.getByRole('searchbox').fill('цибуля');
  await search.getByRole('button', { name: 'Знайти' }).click();
  await expect(page.getByRole('heading', { name: 'Результати пошуку: «цибуля»' })).toBeVisible();
  await expectCount(18);

  // Кожен фільтр звужує вибірку: перевіряємо кількість після кожного кроку
  const steps = [
    [categoryChip, 4],
    [difficultyChip, 3],
    [ratingChip, 2],
  ];
  for (const [chip, count] of steps) {
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expectCount(count);
  }
  const sorted = page.waitForResponse((response) => response.url().includes('sort=time'));
  await sort.selectOption({ label: 'За часом приготування' });
  await sorted;

  const params = () => Object.fromEntries(new URL(page.url()).searchParams);
  await expect.poll(params).toEqual(EXPECTED_PARAMS);

  // Кожна показана картка відповідає фільтрам: категорія, складність і рейтинг
  const cards = page.getByRole('main').getByRole('article');
  await expect(cards.first()).toBeVisible();
  await expect(cards.getByRole('heading')).toHaveText(['Курячий суп з локшиною', 'Грибна юшка']);
  for (const card of await cards.all()) {
    await expect(card.getByText('Перші страви', { exact: true })).toBeVisible();
    await expect(card.getByRole('definition').nth(1)).toHaveText('Легко');
    const rating = (await card.textContent()).match(/Рейтинг (\d+(?:,\d+)?) з 5/);
    expect(Number(rating[1].replace(',', '.'))).toBeGreaterThanOrEqual(4);
  }

  // Після перезавантаження фільтри відновлюються з адреси
  await page.reload();
  await expect(search.getByRole('searchbox')).toHaveValue('цибуля');
  for (const chip of [categoryChip, difficultyChip, ratingChip]) {
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(sort).toHaveValue('time');
});
