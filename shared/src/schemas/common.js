import { z } from 'zod';

// Стандартні повідомлення zod українською — для перевірок, де немає власного тексту.
// Власні повідомлення у схемах мають вищий пріоритет за мовний пакет.
z.config(z.locales.uk());

const TEXT_ERROR = 'Заповніть поле';

// Порожній рядок або самі пробіли означають «не вказано»
export function isBlank(value) {
  return typeof value === 'string' && value.trim() === '';
}

// null (як сервер повертає порожні поля) і порожній рядок — те саме, що поле не передали
export function blankToUndefined(value) {
  return value === null || isBlank(value) ? undefined : value;
}

// Обов’язковий текст: пробіли по краях обрізаються ще до перевірки довжини
export function text(min, max) {
  return z
    .string(TEXT_ERROR)
    .trim()
    .min(min, `Не менше ${min} символів`)
    .max(max, `Не більше ${max} символів`);
}

// Необов’язковий текст: порожній рядок — те саме, що поле не передали
export function optionalText(max) {
  return z.preprocess(
    blankToUndefined,
    z.string(TEXT_ERROR).trim().max(max, `Не більше ${max} символів`).optional(),
  );
}

// Ціле число від min до max (без перетворення рядків на числа)
export function intInRange(min, max) {
  const message = `Вкажіть ціле число від ${min} до ${max}`;
  return z.int(message).min(min, message).max(max, message);
}

// Число (можна дробове) від min до max
export function numberInRange(min, max) {
  const message = `Вкажіть число від ${min} до ${max}`;
  return z.number(message).min(min, message).max(max, message);
}

// Ідентифікатор запису — додатне ціле число
export function id(message) {
  return z.int(message).positive(message);
}

// Slug: малі латинські літери та цифри, слова через один дефіс
export function slug(message) {
  return z
    .string(message)
    .trim()
    .max(80, 'Не більше 80 символів')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, message);
}
