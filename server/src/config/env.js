// Змінні оточення: корінь .env підхоплюється, якщо файл існує.
// Змінні, задані в оболонці, мають пріоритет над .env.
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

export const env = {
  nodeEnv: process.env.NODE_ENV,
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: resolveDatabaseUrl(process.env.DATABASE_URL ?? 'file:./data/cookbook.db'),
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  cookieSecure: process.env.COOKIE_SECURE === 'true',
  clientOrigin: process.env.CLIENT_ORIGIN,
  uploadDir: path.resolve(serverDir, process.env.UPLOAD_DIR ?? 'uploads'),
};
