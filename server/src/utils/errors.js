// Помилки з HTTP-статусом і кодом. Обробник помилок (middleware/errorHandler.js)
// перетворює їх на відповідь { error: { status, code, message, details? } }.
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Некоректний запит', details) {
    super(400, 'BAD_REQUEST', message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Потрібно увійти в обліковий запис', details) {
    super(401, 'UNAUTHORIZED', message, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Недостатньо прав для цієї дії', details) {
    super(403, 'FORBIDDEN', message, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Ресурс не знайдено', details) {
    super(404, 'NOT_FOUND', message, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Дія суперечить наявним даним', details) {
    super(409, 'CONFLICT', message, details);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Перевірте правильність заповнення полів', details) {
    super(422, 'VALIDATION_ERROR', message, details);
  }
}

// Помилки zod у форматі для клієнта: [{ path: 'ingredients.0.unit', message }]
export function zodDetails(error) {
  return error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
}
