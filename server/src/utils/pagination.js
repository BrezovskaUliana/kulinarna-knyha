const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 48;

// Ціле число від 1 з рядка запиту, інакше запасне значення. Безпечне ціле потрібне,
// бо 1e20 теж ціле, але дає skip, який Prisma не зберігає, і запит завершився б помилкою 500.
function toPositiveInt(value, fallback) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 1 ? number : fallback;
}

// Читає ?page і ?limit та рахує, скільки записів пропустити (skip) і взяти (take)
export function parsePagination(query) {
  const page = toPositiveInt(query.page, 1);
  const limit = Math.min(toPositiveInt(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
  return { page, limit, skip: (page - 1) * limit, take: limit };
}

// Формат відповіді зі списком: записи сторінки та дані для перемикача сторінок
export function toPage(items, total, page, limit) {
  return { items, total, page, limit, pages: Math.ceil(total / limit) };
}
