import { NotFoundError } from '../utils/errors.js';

// Невідома адреса: помилка 404 у тому ж форматі, що й решта помилок
export function notFound(req, res, next) {
  next(new NotFoundError('Сторінку або ресурс не знайдено'));
}
