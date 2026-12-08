import { expect } from '@playwright/test';

// Демонстраційний адміністратор із seed-даних
export const ADMIN = { email: 'admin@example.com', password: 'Admin2026' };
const PASSWORD = 'Perevirka2026';

// Унікальний хвіст для пошти й назв: проєкт (браузер), час і випадкова частина.
// Той самий тест одночасно йде в трьох браузерах на спільній базі, і дані не перетинаються
export function uniqueSuffix(testInfo) {
  const random = Math.random().toString(36).slice(2, 6);
  return `${testInfo.project.name}-${Date.now().toString(36)}-${random}`;
}

// Новий користувач для тестів
export function newUser(testInfo) {
  const suffix = uniqueSuffix(testInfo);
  return { name: `Тестер ${suffix}`, email: `e2e-${suffix}@example.com`, password: PASSWORD };
}

// Реєстрація через API там, де сама форма не є предметом тесту. page.request ділить cookie
// з браузером, тож після цього сторінки відкриваються вже від імені користувача
export async function registerViaApi(page, testInfo) {
  const user = newUser(testInfo);
  const response = await page.request.post('/api/auth/register', { data: user });
  expect(response.status()).toBe(201);
  return user;
}

export async function loginViaApi(page, { email, password }) {
  const response = await page.request.post('/api/auth/login', { data: { email, password } });
  expect(response.status()).toBe(200);
}

// Сповіщення про успіх чи інформацію (область role="status" внизу екрана)
export function toast(page, text) {
  return page.getByRole('status').filter({ hasText: text });
}
