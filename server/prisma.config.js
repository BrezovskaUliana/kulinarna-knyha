// Налаштування Prisma CLI (generate, migrate). Prisma 7 сама не читає .env:
// його підхоплює env.js, він же перетворює DATABASE_URL на абсолютну адресу файлу.
import { defineConfig } from 'prisma/config';
import { env } from './src/config/env.js';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: env.databaseUrl,
  },
});
