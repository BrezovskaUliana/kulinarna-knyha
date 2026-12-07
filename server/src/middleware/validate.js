import { BadRequestError, ValidationError, zodDetails } from '../utils/errors.js';

// Перевірка запиту схемами zod: validate({ body, query, params }) — будь-яка з трьох.
// Перевірені й перетворені значення (наприклад, рядок "2" з адреси стає числом 2)
// записуються в req.validated: у Express 5 req.query лише для читання, тому
// замінити його не можна.
export function validate(schemas) {
  return (req, res, next) => {
    // Кілька validate() на одному маршруті (params, а після requireAuth — body)
    // доповнюють один об’єкт, а не стирають результати одне одного
    req.validated ??= {};
    for (const part of ['params', 'query', 'body']) {
      const schema = schemas[part];
      if (!schema) {
        continue;
      }
      const result = schema.safeParse(req[part]);
      if (!result.success) {
        const details = zodDetails(result.error);
        // Помилки у формі (тіло запиту) — 422 з переліком полів, в адресі запиту — 400
        if (part === 'body') {
          throw new ValidationError(undefined, details);
        }
        throw new BadRequestError('Некоректні параметри запиту', details);
      }
      req.validated[part] = result.data;
    }
    next();
  };
}
