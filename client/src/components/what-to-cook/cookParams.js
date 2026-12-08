// Стан сторінки «Що приготувати» живе в рядку адреси: /what-to-cook?have=1,2,3&min=30.
// have — id продуктів, які є вдома; min — поріг збігу у відсотках. Типовий поріг 50 %
// в адресу не пишемо, тож посилання з головної (?have=…) відкриває сторінку саме з ним
export const MIN_OPTIONS = [30, 50, 70];
export const DEFAULT_MIN = 50;

// id з параметра have: лише додатні цілі числа, без повторів, у порядку додавання.
// Сміття на кшталт «abc» чи «-3» мовчки пропускаємо
export function parseHave(value) {
  const ids = (value ?? '')
    .split(',')
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0);
  return [...new Set(ids)];
}

// Поріг з параметра min; будь-яке інше значення, ніж 30, 50 чи 70, означає типовий
export function parseMin(value) {
  const min = Number(value);
  return MIN_OPTIONS.includes(min) ? min : DEFAULT_MIN;
}

// Записує набір і поріг у параметри адреси; порожній набір і типовий поріг прибираємо
export function writeCookParams(params, have, min) {
  if (have.length > 0) params.set('have', have.join(','));
  else params.delete('have');
  if (min === DEFAULT_MIN) params.delete('min');
  else params.set('min', String(min));
  return params;
}
