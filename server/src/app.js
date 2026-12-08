import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { openapiSpec } from './docs/openapi.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import routes from './routes/index.js';

// Зібраний клієнт (npm run build) сервер віддає сам у режимі production
const defaultClientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));

// Значення Cache-Control. no-cache не забороняє кеш, а змушує браузер щоразу перепитувати
// сервер; якщо файл не змінився, сервер відповідає коротким 304 без вмісту.
const CACHE_REVALIDATE = 'no-cache';
const CACHE_ONE_DAY = 'public, max-age=86400';
const CACHE_ONE_YEAR = 'public, max-age=31536000, immutable';

// Кеш файлів зібраного клієнта. express.static викликає цю функцію лише для знайденого
// файлу, тож відповідь 404 довгого кешу не отримує.
function clientCacheHeaders(clientDist) {
  return (res, filePath) => {
    const file = path.relative(clientDist, filePath);
    if (file === 'index.html') {
      // index.html посилається на файли поточного релізу, тому браузер перевіряє його щоразу
      res.setHeader('Cache-Control', CACHE_REVALIDATE);
    } else if (file.startsWith(`assets${path.sep}`)) {
      // Vite додає до імен файлів у assets/ хеш вмісту: новий вміст отримує нове ім’я,
      // тож файл за старою адресою ніколи не змінюється (immutable)
      res.setHeader('Cache-Control', CACHE_ONE_YEAR);
    } else {
      res.setHeader('Cache-Control', CACHE_ONE_DAY);
    }
  };
}

// Кеш завантажених зображень
function uploadCacheHeaders(res, filePath) {
  if (path.relative(env.uploadDir, filePath).startsWith(`seed${path.sep}`)) {
    // Фото з початкових даних (seed/<slug>.jpg) новий реліз може замінити під тим самим
    // ім’ям, тому браузер тримає їх лише добу
    res.setHeader('Cache-Control', CACHE_ONE_DAY);
  } else {
    // Фото користувача має випадкове ім’я (UUID) і ніколи не перезаписується (immutable)
    res.setHeader('Cache-Control', CACHE_ONE_YEAR);
  }
}

// Створює застосунок Express без запуску сервера: index.js запускає його на порту,
// а тести надсилають запити напряму через supertest. Параметри потрібні тестам: clientDist —
// папка зібраного клієнта, serveClient — чи віддавати його (типово лише в production).
export function createApp({ clientDist = defaultClientDist, serveClient = env.isProduction } = {}) {
  const app = express();
  const clientIndex = path.join(clientDist, 'index.html');

  // За проксі хостингу IP клієнта береться з заголовка X-Forwarded-For (див. env.trustProxy)
  if (env.trustProxy > 0) {
    app.set('trust proxy', env.trustProxy);
  }

  // Заголовки безпеки. Content-Security-Policy дозволяє завантажувати скрипти, стилі,
  // зображення й шрифти лише з цього ж сайту, тож впроваджений чужий скрипт не виконається.
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          // Сторінка Swagger UI містить вбудовані блоки <style> і атрибути style
          styleSrc: ["'self'", "'unsafe-inline'"],
          // data: — дрібні іконки у стилях Swagger UI, blob: — попередній перегляд фото
          // рецепта перед завантаженням (URL.createObjectURL)
          imgSrc: ["'self'", 'data:', 'blob:'],
          // data: — Vite вбудовує малі файли (до 4 КБ, наприклад підмножину шрифту) у CSS
          // як data: URL (документація Vite, розділ «Content Security Policy»)
          fontSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          // Вбудувати сайт в iframe може лише він сам (захист від clickjacking)
          frameAncestors: ["'self'"],
          // upgrade-insecure-requests навмисно немає: застосунок працює і через
          // http://localhost (захист, e2e-тести), а Safari/WebKit переводить на https
          // навіть запити до localhost. На HTTPS-хостингу всі адреси й так відносні.
        },
      },
    }),
  );

  // У розробці клієнт Vite працює на іншому порту; cookie надсилається лише з credentials
  if (env.isDevelopment && env.clientOrigin) {
    app.use(cors({ origin: env.clientOrigin, credentials: true }));
  }

  // Журнал запитів: короткий кольоровий у розробці, стандартний Apache у production
  if (!env.isTest) {
    app.use(morgan(env.isDevelopment ? 'dev' : 'combined'));
  }

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Завантажені зображення; відсутній файл — 404, а не сторінка клієнта
  app.use('/uploads', express.static(env.uploadDir, { setHeaders: uploadCacheHeaders }), notFound);

  // Документація API: опис у JSON і Swagger UI. Опис вбудований у сторінку, а онлайн-валідатор
  // вимкнено, тому Swagger UI нічого не завантажує зі сторонніх сайтів. Сторінку віддає лише
  // GET /api/docs, тож інші адреси і методи під /api/docs дістають JSON 404.
  app.get('/api/docs.json', (req, res) => {
    res.json(openapiSpec);
  });
  app.use('/api/docs', swaggerUi.serve);
  app.get('/api/docs', swaggerUi.setup(openapiSpec, { swaggerOptions: { validatorUrl: null } }));

  app.use('/api', routes);
  // Невідомі адреси /api — 404 у форматі JSON
  app.use('/api', notFound);

  if (serveClient && existsSync(clientIndex)) {
    app.use(express.static(clientDist, { setHeaders: clientCacheHeaders(clientDist) }));
    // Маршрути клієнта (/recipes/borshch тощо) обробляє React, тому сервер віддає index.html.
    // Адреса з розширенням файлу (/assets/nope.js) — відсутній файл, на неї 404.
    app.get('/{*splat}', (req, res, next) => {
      if (path.extname(req.path)) {
        return next();
      }
      res.sendFile(clientIndex, { headers: { 'Cache-Control': CACHE_REVALIDATE } });
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
