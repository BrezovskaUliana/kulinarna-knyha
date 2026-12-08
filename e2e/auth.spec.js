import { expect, test } from '@playwright/test';
import { newUser, toast } from './helpers.js';

test('a visitor registers, logs out from the user menu and logs back in', async ({
  page,
}, testInfo) => {
  const user = newUser(testInfo);
  const header = page.getByRole('banner');
  // Меню користувача, на кнопці якого видно ім’я цього користувача. Назву кнопки не порівнюємо
  // дослівно: пробіли між іменем і словами «меню користувача» залежать від розмітки
  const userMenu = header
    .getByRole('button', { name: /меню користувача/ })
    .filter({ hasText: user.name });
  const loginLink = header.getByRole('link', { name: 'Увійти' });
  // Заголовок головної: перехід завершено, і шапка вже не перемальовується під час кліку
  const homeTitle = page.getByRole('heading', { level: 1, name: 'Готуй так, щоб аж шкварчало!' });

  // Реєстрація через форму
  await page.goto('/register');
  await page.getByLabel('Ім’я').fill(user.name);
  await page.getByLabel('Електронна пошта').fill(user.email);
  await page.getByLabel(/^Пароль/).fill(user.password);
  await page.getByRole('button', { name: 'Створити акаунт' }).click();

  await expect(toast(page, `Акаунт створено. Вітаємо, ${user.name}!`)).toBeVisible();
  await expect(homeTitle).toBeVisible();
  await expect(userMenu).toBeVisible();
  await expect(loginLink).toHaveCount(0);

  // Вихід з меню користувача
  await userMenu.click();
  await page.getByRole('button', { name: 'Вийти' }).click();

  await expect(toast(page, 'Ви вийшли з облікового запису')).toBeVisible();
  await expect(userMenu).toHaveCount(0);
  await expect(loginLink).toBeVisible();

  // Повторний вхід через форму
  await loginLink.click();
  await page.getByLabel('Електронна пошта').fill(user.email);
  await page.getByLabel(/^Пароль/).fill(user.password);
  await page.getByRole('button', { name: 'Увійти', exact: true }).click();

  await expect(toast(page, `З поверненням, ${user.name}!`)).toBeVisible();
  await expect(homeTitle).toBeVisible();
  await expect(userMenu).toBeVisible();
  await expect(loginLink).toHaveCount(0);
});
