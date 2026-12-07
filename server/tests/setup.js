import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const TEST_DATABASE_URL = 'file:./data/test.db';
export const TEST_UPLOAD_DIR = './data/test-uploads';

const serverDir = fileURLToPath(new URL('..', import.meta.url));

// Перед усіма тестами: стара тестова база і папка завантажень видаляються,
// а нова база створюється з міграцій (папку завантажень створює env.js під час імпорту)
export function setup() {
  for (const suffix of ['', '-journal', '-wal', '-shm']) {
    rmSync(`${serverDir}data/test.db${suffix}`, { force: true });
  }
  rmSync(`${serverDir}data/test-uploads`, { recursive: true, force: true });
  // Змінні test.env у глобальному налаштуванні недоступні, тому їх передаємо явно
  execSync('npx prisma migrate deploy', {
    cwd: serverDir,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'test', DATABASE_URL: TEST_DATABASE_URL },
  });
}
