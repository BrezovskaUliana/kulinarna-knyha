import { z } from 'zod';
import { text } from './common.js';

const EMAIL_REQUIRED = 'Вкажіть адресу електронної пошти';
const PASSWORD_REQUIRED = 'Введіть пароль';

/**
 * Адреса електронної пошти (реєстрація, вхід).
 * Пробіли по краях обрізаються, регістр знижується: " Olena@Example.COM " → "olena@example.com".
 * Правило: коректна адреса, не довша за 254 символи.
 */
export const emailSchema = z
  .string(EMAIL_REQUIRED)
  .trim()
  .toLowerCase()
  .min(1, EMAIL_REQUIRED)
  .max(254, 'Не більше 254 символів')
  // Формат перевіряємо вже після обрізання й зміни регістру
  .pipe(z.email('Неправильна адреса електронної пошти'));

/**
 * Новий пароль під час реєстрації (bcrypt враховує лише перші 72 байти).
 * Правило: щонайменше 8 символів, не більше 72 байтів, хоча б одна літера будь-якої абетки і одна цифра.
 */
export const passwordSchema = z
  .string(PASSWORD_REQUIRED)
  .min(8, 'Пароль має містити щонайменше 8 символів')
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    'Пароль задовгий: не більше 72 байтів (приблизно 36 кириличних або 72 латинські символи)',
  )
  .regex(/\p{L}/u, 'Пароль має містити хоча б одну літеру')
  .regex(/\d/, 'Пароль має містити хоча б одну цифру');

/**
 * Дані реєстрації після перевірки.
 * @typedef {object} RegisterInput
 * @property {string} name ім’я без пробілів по краях
 * @property {string} email адреса в нижньому регістрі
 * @property {string} password пароль як є
 */

/**
 * Тіло запиту POST /auth/register; результат — RegisterInput.
 * Правило: ім’я 2–60 символів, коректна пошта, надійний пароль.
 */
export const registerSchema = z.object({
  name: text(2, 60),
  email: emailSchema,
  password: passwordSchema,
});

/**
 * Дані входу після перевірки.
 * @typedef {object} LoginInput
 * @property {string} email адреса в нижньому регістрі
 * @property {string} password пароль як є
 */

/**
 * Тіло запиту POST /auth/login; результат — LoginInput.
 * Правило: коректна пошта і непорожній пароль (вимоги до складності пароля тут не діють).
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string(PASSWORD_REQUIRED).min(1, PASSWORD_REQUIRED),
});
