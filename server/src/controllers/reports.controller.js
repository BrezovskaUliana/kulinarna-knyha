import { parseId } from '../models/recipe.model.js';
import * as reportsService from '../services/reports.service.js';
import { BadRequestError, NotFoundError } from '../utils/errors.js';

// Найбільша кількість порцій, як і в самому рецепті (1–50)
const MAX_SERVINGS = 50;

// Кількість порцій з ?servings=: не задано — undefined (тоді порцій як у рецепті),
// інакше ціле число від 1 до 50 лише з цифр
function parseServings(value) {
  if (value === undefined) {
    return undefined;
  }
  const servings = Number(value);
  if (
    typeof value !== 'string' ||
    !/^\d+$/.test(value) ||
    servings < 1 ||
    servings > MAX_SERVINGS
  ) {
    throw new BadRequestError('Кількість порцій має бути від 1 до 50');
  }
  return servings;
}

// encodeURIComponent лишає ' ( ) * як є, а в filename* (RFC 5987) їх треба кодувати
function encodeFileName(value) {
  return encodeURIComponent(value).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

// PDF як файл для завантаження. filename — латинська назва для старих програм,
// filename* — українська назва в UTF-8, яку показують сучасні браузери.
function sendPdf(res, pdf, asciiName, title) {
  res.set('Content-Type', 'application/pdf');
  res.set(
    'Content-Disposition',
    `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeFileName(title)}.pdf`,
  );
  res.send(pdf);
}

// GET /recipes/:id/pdf?servings=N — картка рецепта на N порцій
export async function recipePdf(req, res) {
  const servings = parseServings(req.query.servings);
  const { pdf, slug, title } = await reportsService.recipePdf(req.params.id, req.user, servings);
  sendPdf(res, pdf, `${slug}.pdf`, title);
}

// GET /shopping-lists/:id/pdf — список покупок для друку
export async function shoppingListPdf(req, res) {
  const id = parseId(req.params.id);
  // Некоректний id — такий самий 404, як і неіснуючий список
  if (id === null) {
    throw new NotFoundError('Список покупок не знайдено');
  }
  const { pdf, title } = await reportsService.shoppingListPdf(id, req.user);
  sendPdf(res, pdf, `shopping-list-${id}.pdf`, title);
}
