import { MulterError } from 'multer';
import { Prisma } from '../../generated/prisma/client.ts';
import { env } from '../config/env.js';
import { AppError, zodDetails } from '../utils/errors.js';

const INTERNAL_MESSAGE = 'Внутрішня помилка сервера. Спробуйте пізніше';

// Помилки бази даних, які спричинив сам запит (Prisma), за їхніми кодами
function describePrismaError(err) {
  switch (err.code) {
    case 'P2002': // порушено унікальність, наприклад така пошта вже є
      return { status: 409, code: 'CONFLICT', message: 'Запис з такими даними вже існує' };
    case 'P2003': // порушено зовнішній ключ, наприклад категорія ще має рецепти
      return {
        status: 409,
        code: 'CONFLICT',
        message: 'Запис пов’язаний з іншими даними, тому цю дію виконати не можна',
      };
    case 'P2025': // запис для зміни чи видалення не знайдено
      return { status: 404, code: 'NOT_FOUND', message: 'Запис не знайдено' };
    default:
      return null;
  }
}

// Будь-яка помилка → { status, code, message, details? } для відповіді клієнту
function describeError(err) {
  if (err instanceof AppError) {
    return { status: err.status, code: err.code, message: err.message, details: err.details };
  }
  // Помилка zod з schema.parse(); сам zod сервер не імпортує, тому перевіряємо за ознаками
  if (err.name === 'ZodError' && Array.isArray(err.issues)) {
    return {
      status: 422,
      code: 'VALIDATION_ERROR',
      message: 'Перевірте правильність заповнення полів',
      details: zodDetails(err),
    };
  }
  // Помилки express.json(): зламаний JSON або завелике тіло запиту
  if (err.type === 'entity.parse.failed') {
    return { status: 400, code: 'INVALID_JSON', message: 'Тіло запиту не є коректним JSON' };
  }
  if (err.type === 'entity.too.large') {
    return { status: 413, code: 'PAYLOAD_TOO_LARGE', message: 'Тіло запиту завелике' };
  }
  // Помилки завантаження файлу (multer): код помилки передається клієнту як є
  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Файл завеликий' : 'Не вдалося завантажити файл';
    return { status: 400, code: err.code, message };
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    const described = describePrismaError(err);
    if (described) {
      return described;
    }
  }
  // Інші помилки запиту, які Express позначає статусом 4xx,
  // наприклад зіпсований %-код у параметрі адреси
  if (err.status >= 400 && err.status < 500) {
    return { status: err.status, code: 'BAD_REQUEST', message: 'Некоректний запит' };
  }
  // Непередбачена помилка: у production подробиці не показуємо
  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: env.isProduction ? INTERNAL_MESSAGE : err.message || INTERNAL_MESSAGE,
  };
}

// Єдиний обробник помилок: Express впізнає його за чотирма параметрами.
// Відповідь завжди { error: { status, code, message, details? } }.
export function errorHandler(err, req, res, next) {
  // Якщо відповідь уже почала надсилатися, змінити її не можна: передаємо Express
  if (res.headersSent) {
    return next(err);
  }
  const { status, code, message, details } = describeError(err);
  // У журнал пишемо лише помилки сервера (5xx); помилки клієнта (4xx) — звичайна ситуація
  if (status >= 500) {
    console.error(err);
  }
  const error = { status, code, message };
  if (details !== undefined) {
    error.details = details;
  }
  res.status(status).json({ error });
}
