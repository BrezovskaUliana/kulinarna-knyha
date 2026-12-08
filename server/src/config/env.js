// Змінні оточення: корінь .env підхоплюється, якщо файл існує.
// Змінні, задані в оболонці, мають пріоритет над .env.
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const serverDir = fileURLToPath(new URL('../..', import.meta.url));
const envPath = fileURLToPath(new URL('../../../.env', import.meta.url));

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

// Режим: NODE_ENV з оболонки, інакше development для `npm run dev` (--dev), інакше production
process.env.NODE_ENV ??= process.argv.includes('--dev') ? 'development' : 'production';

const nodeEnv = process.env.NODE_ENV;
const isProduction = nodeEnv === 'production';

// Адреса SQLite має вигляд file:<шлях>. Відносний шлях рахується від папки server/,
// тому Prisma CLI і сервер відкривають той самий файл з будь-якої поточної папки.
function resolveDatabaseUrl(url) {
  if (!url.startsWith('file:')) {
    throw new Error('DATABASE_URL має починатися з file:');
  }
  const filePath = path.resolve(serverDir, url.slice('file:'.length));
  // Драйвер better-sqlite3 не створює папку для файлу бази, тому створюємо її тут
  mkdirSync(path.dirname(filePath), { recursive: true });
  // Прямі скісні риски, щоб адреса була однакова і з шляхами Windows
  return `file:${filePath.replaceAll('\\', '/')}`;
}

// Секрет для підпису токенів входу. У production без JWT_SECRET тут буде null,
// і сервер не запуститься (див. ensureJwtSecret). Для розробки й тестів
// підходить випадковий секрет, який живе до перезапуску процесу.
function resolveJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (isProduction) {
    return null;
  }
  console.warn(
    'JWT_SECRET не задано: використовується випадковий секрет, тому після перезапуску сервера всім доведеться увійти знову',
  );
  return randomBytes(32).toString('hex');
}

// Папка для завантажених зображень; відносний шлях рахується від папки server/.
// Порожнє значення теж означає uploads: інакше статика віддавала б усю папку server/.
function resolveUploadDir(dir) {
  const uploadDir = path.resolve(serverDir, dir || 'uploads');
  mkdirSync(uploadDir, { recursive: true });
  return uploadDir;
}

// Ціле число не менше min зі змінної оточення; порожнє або некоректне значення дає fallback
function readInteger(name, fallback, min) {
  const number = Number(process.env[name]);
  return process.env[name] && Number.isInteger(number) && number >= min ? number : fallback;
}

export const env = {
  nodeEnv,
  isProduction,
  isDevelopment: nodeEnv === 'development',
  isTest: nodeEnv === 'test',
  // Порт зі змінної PORT; 7860 — типовий порт застосунку, хостинг може передати свій
  port: process.env.PORT ? Number(process.env.PORT) : 7860,
  databaseUrl: resolveDatabaseUrl(process.env.DATABASE_URL ?? 'file:./data/cookbook.db'),
  jwtSecret: resolveJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  clientOrigin: process.env.CLIENT_ORIGIN,
  uploadDir: resolveUploadDir(process.env.UPLOAD_DIR),
  // Скільки спроб входу чи реєстрації дозволено з однієї адреси за 15 хвилин
  authRateLimit: readInteger('AUTH_RATE_LIMIT', 20, 1),
  // Кількість проксі перед сервером. За проксі хостингу всі клієнти мають його IP-адресу,
  // і ліміт спроб входу рахував би всіх разом. Задавайте число проксі лише там; 0 — вимкнено.
  trustProxy: readInteger('TRUST_PROXY', 0, 0),
};

// Найкоротший дозволений секрет у production
const MIN_JWT_SECRET_LENGTH = 32;

// Без секрету в production сервер не запускається. Перевірка винесена в окрему функцію,
// яку викликає лише index.js: env.js імпортують також Prisma CLI (prisma generate під час
// збирання образу, де секрету ще немає) і seed, і сам імпорт не повинен зупиняти процес.
export function ensureJwtSecret() {
  if (!env.isProduction) {
    return;
  }
  if (!env.jwtSecret) {
    console.error(
      [
        'Помилка: не задано JWT_SECRET, без нього сервер у режимі production не запускається.',
        'Задайте змінну оточення JWT_SECRET (на хостингу — як секрет застосунку)',
        'або виконайте `npm run build`: локально він створить файл .env з випадковим секретом.',
      ].join('\n'),
    );
    process.exit(1);
  }
  // Це відхиляє і заглушку з .env.example, і короткі прості значення: з ними будь-хто
  // міг би підробити токен входу
  if (env.jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    console.error(
      [
        `Помилка: JWT_SECRET закороткий, потрібно щонайменше ${MIN_JWT_SECRET_LENGTH} символи.`,
        'Алгоритм HS256 вимагає 256-бітного ключа.',
        'Команда `npm run build` локально записує в .env випадковий секрет з 64 символів;',
        'на хостингу задайте довгий випадковий секрет.',
      ].join('\n'),
    );
    process.exit(1);
  }
}
