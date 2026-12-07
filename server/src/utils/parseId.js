import { BadRequestError } from './errors.js';

// Ідентифікатор з адреси (наприклад, /recipes/:id) — додатне ціле число без нулів попереду,
// інакше 400 (а не помилка Prisma з 500). Так відповідають усі адреси, і на читання, і на зміну:
// специфікація для некоректних параметрів передбачає 400, а некоректний id — помилка клієнта,
// яка нічого не каже про те, чи існує запис.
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
