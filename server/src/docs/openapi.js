// Опис API у форматі OpenAPI 3.1 для Swagger UI.
// Тут поки лише схема помилки і перевірка стану сервера, решта ендпоінтів додається пізніше.
export const openapiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Електронна кулінарна книга API',
    version: '1.0.0',
    description:
      'REST API електронної кулінарної книги: рецепти, інгредієнти, оцінки та списки покупок.',
  },
  servers: [{ url: '/api' }],
  components: {
    schemas: {
      Error: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['status', 'code', 'message'],
            properties: {
              status: { type: 'integer', example: 404 },
              code: { type: 'string', example: 'NOT_FOUND' },
              message: { type: 'string', example: 'Рецепт не знайдено' },
              details: {
                type: 'array',
                description: 'Помилки полів (лише для помилок валідації)',
                items: {
                  type: 'object',
                  required: ['path', 'message'],
                  properties: {
                    path: { type: 'string', example: 'email' },
                    message: { type: 'string', example: 'Невірний формат пошти' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Перевірка стану сервера і бази даних',
        responses: {
          200: {
            description: 'Сервер і база працюють',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    db: { type: 'string', example: 'ok' },
                    uptime: {
                      type: 'integer',
                      description: 'Секунд з запуску сервера',
                      example: 120,
                    },
                  },
                },
              },
            },
          },
          503: {
            description: 'База даних недоступна',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'error' },
                    db: { type: 'string', example: 'error' },
                    uptime: {
                      type: 'integer',
                      description: 'Секунд з запуску сервера',
                      example: 120,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};
