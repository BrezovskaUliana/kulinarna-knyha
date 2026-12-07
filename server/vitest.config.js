import { defineConfig } from 'vitest/config';
import { TEST_DATABASE_URL, TEST_UPLOAD_DIR } from './tests/setup.js';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    // Окрема база й папка для тестів: вони стирають усі дані й не мають зачепити робочі.
    // Усі налаштування, які читає env.js, задано тут, тож .env розробника не впливає на тести.
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: TEST_DATABASE_URL,
      UPLOAD_DIR: TEST_UPLOAD_DIR,
      JWT_SECRET: 'test-secret',
      COOKIE_SECURE: 'false',
      JWT_EXPIRES_IN: '7d',
      TRUST_PROXY: '0',
      // Ліміт спроб входу рахується в пам’яті процесу, тож у тестах його підвищено
      AUTH_RATE_LIMIT: '1000',
    },
    globalSetup: './tests/setup.js',
    // Усі файли тестів працюють з одним файлом SQLite, тому запускаються по черзі
    fileParallelism: false,
  },
});
