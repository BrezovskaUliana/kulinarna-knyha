import { randomBytes } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

// Порт можна змінити, щоб набір тестів працював поруч з іншим запущеним стендом
const PORT = Number(process.env.E2E_PORT) || 4385;
const BASE_URL = `http://localhost:${PORT}`;
const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 375, height: 812 };
const TABLET = { width: 768, height: 1024 };
const RESPONSIVE = /responsive\.spec\.js$/;

// Наскрізні тести на зібраному застосунку в режимі production.
// Перед запуском сервер мігрує й повністю перезаповнює окрему базу e2e.db, тож кожен прогін
// починається з тих самих демонстраційних даних. База одна на всі браузери: кожен тест створює
// власних користувачів, рецепти й продукти з унікальними назвами і не змінює демо-дані,
// тому Chromium, Firefox і WebKit можуть працювати з нею одночасно.
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/e2e-results.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    // Без анімацій появи блоки сторінок видно одразу, без прокручування до них
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    cwd: 'server',
    command: 'npx prisma migrate deploy && node prisma/seed.js && node src/index.js',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: false,
    timeout: 120_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
    env: {
      NODE_ENV: 'production',
      PORT: String(PORT),
      DATABASE_URL: 'file:./data/e2e.db',
      UPLOAD_DIR: 'data/e2e-uploads',
      // Новий випадковий секрет на кожен прогін: у файлах проєкту секретів немає
      JWT_SECRET: randomBytes(32).toString('hex'),
      COOKIE_SECURE: 'false',
      // Тести реєструють і входять багато разів з однієї адреси
      AUTH_RATE_LIMIT: '1000',
      TRUST_PROXY: '0',
    },
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: RESPONSIVE,
      use: { ...devices['Desktop Chrome'], viewport: DESKTOP },
    },
    {
      name: 'firefox',
      testIgnore: RESPONSIVE,
      use: { ...devices['Desktop Firefox'], viewport: DESKTOP },
    },
    {
      name: 'webkit',
      testIgnore: RESPONSIVE,
      use: { ...devices['Desktop Safari'], viewport: DESKTOP },
    },
    {
      name: 'mobile-chromium',
      testMatch: RESPONSIVE,
      use: { ...devices['Pixel 7'], viewport: PHONE },
    },
    {
      name: 'mobile-webkit',
      testMatch: RESPONSIVE,
      use: { ...devices['iPhone 13'], viewport: PHONE },
    },
    {
      name: 'tablet-chromium',
      testMatch: RESPONSIVE,
      use: { ...devices['Desktop Chrome'], viewport: TABLET, isMobile: true, hasTouch: true },
    },
  ],
});
