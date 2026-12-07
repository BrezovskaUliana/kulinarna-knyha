import { createApp } from './app.js';
import { env, ensureJwtSecret } from './config/env.js';
import { prisma } from './models/prisma.js';

// У production без JWT_SECRET процес завершується тут, ще до запуску сервера
ensureJwtSecret();

const app = createApp();

// Express 5 передає помилку запуску (наприклад, зайнятий порт) у цей callback
const server = app.listen(env.port, (error) => {
  if (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(
        `Порт ${env.port} уже зайнятий іншою програмою. Закрийте її або задайте інший порт у змінній PORT.`,
      );
    } else {
      console.error('Не вдалося запустити сервер:', error);
    }
    process.exit(1);
  }
  console.log(`Сервер: http://localhost:${env.port} (режим ${env.nodeEnv})`);
});

// Зупинка (Ctrl+C або сигнал від хостингу): сервер перестає приймати нові з’єднання,
// дочікується поточних запитів і закриває базу даних
function shutdown(signal) {
  console.log(`${signal}: зупинка сервера`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
