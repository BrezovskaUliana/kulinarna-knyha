import { expect, test } from '@playwright/test';
import { ADMIN, loginViaApi, toast, uniqueSuffix } from './helpers.js';

test('the administrator adds an ingredient, finds it and edits its calories', async ({
  page,
}, testInfo) => {
  await loginViaApi(page, ADMIN);
  const name = `продукт перевірки ${uniqueSuffix(testInfo)}`;

  // Новий продукт у довіднику
  await page.goto('/admin?tab=ingredients');
  await page.getByRole('button', { name: 'Новий інгредієнт' }).click();
  const createForm = page.getByRole('dialog', { name: 'Новий інгредієнт' });
  await createForm.getByLabel('Назва').fill(name);
  await createForm.getByLabel('Група').selectOption({ label: 'Овочі' });
  await createForm.getByLabel('Спосіб вимірювання').selectOption({ label: 'Маса' });
  await createForm.getByLabel('Калорійність (ккал)').fill('120');
  await createForm.getByLabel('Білки (г)').fill('2');
  await createForm.getByLabel('Жири (г)').fill('1');
  await createForm.getByLabel('Вуглеводи (г)').fill('25');
  await createForm.getByRole('button', { name: 'Додати інгредієнт' }).click();
  await expect(toast(page, `Інгредієнт «${name}» додано`)).toBeVisible();

  // Пошук за назвою знаходить саме його; третя колонка таблиці — ккал
  const search = page.getByRole('search', { name: 'Пошук інгредієнта' });
  await search.getByRole('searchbox').fill(name);
  await search.getByRole('button', { name: 'Знайти' }).click();
  await expect(page.getByText('Знайдено 1 інгредієнт', { exact: true })).toBeVisible();
  const row = page.getByRole('row').filter({ hasText: name });
  const kcal = row.getByRole('cell').nth(2);
  await expect(kcal).toHaveText('120');

  // Редагування калорійності
  await row.getByRole('button', { name: `Редагувати «${name}»` }).click();
  const editForm = page.getByRole('dialog', { name: `Редагувати «${name}»` });
  await editForm.getByLabel('Калорійність (ккал)').fill('135');
  await editForm.getByRole('button', { name: 'Зберегти зміни' }).click();
  await expect(toast(page, `Інгредієнт «${name}» збережено`)).toBeVisible();
  await expect(kcal).toHaveText('135');
});
