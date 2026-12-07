import { BadRequestError } from './errors.js';

// Ідентифікатор з адреси (наприклад, /recipes/:id) має бути додатним цілим числом,
// інакше відповідь 400 замість помилки Prisma і статусу 500
export function parseId(value) {
  if (
    typeof value === 'string' &&
    /^[1-9]\d*$/.test(value) &&
    Number.isSafeInteger(Number(value))
  ) {
    return Number(value);
  }
  throw new BadRequestError('Некоректний ідентифікатор');
}
