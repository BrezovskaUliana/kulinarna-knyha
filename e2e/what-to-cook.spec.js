import { expect, test } from '@playwright/test';

const PRODUCTS = ['яйця курячі', 'картопля', 'цибуля ріпчаста', 'морква'];

// id продукту в довіднику за точною назвою
async function ingredientId(page, name) {
  const response = await page.request.get('/api/ingredients', { params: { q: name, limit: 10 } });
  const { items } = await response.json();
  return items.find((item) => item.name === name).id;
}

test('chosen products list dishes with the best match first', async ({ page }) => {
  const expectedIds = await Promise.all(PRODUCTS.map((name) => ingredientId(page, name)));

  // Три продукти — магнітами на холодильнику, четвертий — пошуком
  await page.goto('/what-to-cook');
  const results = page.getByRole('region', { name: /Усі страви/ });
  const fridge = page.getByRole('list', { name: 'Продукти, які є вдома' });
  await expect(page.getByText('Поки нічого не підібрали')).toBeVisible();
  for (const label of ['яйця', 'картопля', 'цибуля']) {
    const magnet = fridge.getByRole('button', { name: label, exact: true });
    await expect(magnet).toHaveAttribute('aria-pressed', 'false');
    await magnet.click();
    await expect(magnet).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('combobox', { name: 'Додай продукт' }).fill('морква');
  await page.getByRole('option', { name: /^морква / }).click();
  const carrot = fridge.getByRole('button', { name: 'морква', exact: true });
  await expect(carrot).toHaveAttribute('aria-pressed', 'true');

  // Набір продуктів записано в адресу
  const have = () => new URL(page.url()).searchParams.get('have');
  await expect.poll(have).toBe(expectedIds.join(','));

  await expect(page.getByText(/^Підібрали \d+ страв\S* під твій набір$/)).toBeVisible();
  await expect(page.getByText('Найкращий збіг')).toBeVisible();

  // Відсотки збігу йдуть від більшого до меншого
  const meters = results.getByRole('meter');
  await expect(meters.first()).toBeVisible();
  const percents = [];
  for (const meter of await meters.all()) {
    percents.push(Number(await meter.getAttribute('aria-valuenow')));
  }
  expect(percents.length).toBeGreaterThan(1);
  expect(percents).toEqual(percents.toSorted((a, b) => b - a));
});
