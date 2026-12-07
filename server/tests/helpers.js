import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { prisma } from '../src/models/prisma.js';
import { AUTH_COOKIE } from '../src/utils/cookies.js';
import { signToken } from '../src/utils/jwt.js';
import { hashPassword } from '../src/utils/password.js';

// Тести працюють лише з тестовою базою: імпорт цього файлу зупиняє тести до першого запису,
// якщо база інша (наприклад, vitest запущено з кореня без конфігурації server/)
if (!env.databaseUrl.endsWith('/data/test.db')) {
  throw new Error(`Тести дозволено лише з тестовою базою, а не з ${env.databaseUrl}`);
}

let userCounter = 0;

export function createTestApp() {
  return createApp();
}

// Очищає всі таблиці: спочатку залежні від інших, щоб не порушити зовнішні ключі
export async function resetDb() {
  await prisma.$transaction([
    prisma.shoppingListItem.deleteMany(),
    prisma.shoppingListRecipe.deleteMany(),
    prisma.shoppingList.deleteMany(),
    prisma.rating.deleteMany(),
    prisma.favorite.deleteMany(),
    prisma.recipeIngredient.deleteMany(),
    prisma.recipeStep.deleteMany(),
    prisma.recipe.deleteMany(),
    prisma.ingredient.deleteMany(),
    prisma.category.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

// Створює користувача в базі; повертає його разом зі звичайним (нехешованим) паролем
export async function createUser({
  role = 'USER',
  isBlocked = false,
  name,
  email,
  password = 'password123',
} = {}) {
  userCounter += 1;
  const user = await prisma.user.create({
    data: {
      email: email ?? `user${userCounter}@example.com`,
      name: name ?? `Тестовий користувач ${userCounter}`,
      passwordHash: await hashPassword(password),
      role,
      isBlocked,
    },
  });
  return { ...user, password };
}

/**
 * Клієнт запитів (supertest agent), який уже «увійшов» як user: з кожним запитом надсилає
 * cookie `token` з підписаним токеном входу.
 * Cookie задано вручну, тож вихід його не прибирає: вихід перевіряють після справжнього входу,
 * а не з цим клієнтом.
 * @param {{ id: number, role: string }} user користувач з бази, наприклад результат createUser
 * @returns {import('supertest').Agent}
 */
export function signedInAs(user) {
  return request.agent(createTestApp()).set('Cookie', `${AUTH_COOKIE}=${signToken(user)}`);
}
