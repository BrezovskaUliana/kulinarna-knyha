import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

// Обмеження спроб входу й реєстрації з однієї IP-адреси: захист від перебору паролів.
// Підключається до окремих маршрутів: router.post('/login', authLimiter, handler)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.authRateLimit,
  // Заголовки RateLimit і RateLimit-Policy за стандартом IETF, без старих X-RateLimit-*
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  // Відповідь 429 у загальному форматі помилок
  handler: (req, res, next) => {
    next(
      new AppError(
        429,
        'TOO_MANY_REQUESTS',
        'Забагато спроб. Зачекайте кілька хвилин і спробуйте знову',
      ),
    );
  },
});
