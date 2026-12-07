// Опис API у форматі OpenAPI 3.1 для Swagger UI (GET /api/docs) і JSON (GET /api/docs.json).
// Тут описано всі ендпоінти. Повторювані частини винесено в components: схеми даних (schemas),
// параметри (parameters) і відповіді з помилками (responses), а в операціях на них посилається $ref.
export const openapiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Електронна кулінарна книга API',
    version: '1.0.0',
    description:
      'REST API електронної кулінарної книги: рецепти, інгредієнти, оцінки та списки покупок.',
  },
  servers: [{ url: '/api' }],
  tags: [
    { name: 'Сервіс', description: 'Перевірка стану сервера' },
    { name: 'Автентифікація', description: 'Реєстрація, вхід і вихід, поточний користувач' },
    { name: 'Категорії', description: 'Категорії рецептів' },
    { name: 'Інгредієнти', description: 'Довідник інгредієнтів з харчовою цінністю' },
    { name: 'Рецепти', description: 'Перегляд, створення і зміна рецептів' },
    { name: 'Пошук', description: 'Пошук рецептів і добір рецептів з наявних продуктів' },
    { name: 'Оцінки', description: 'Оцінки та коментарі до рецептів' },
    { name: 'Обране', description: 'Обрані рецепти користувача' },
    { name: 'Списки покупок', description: 'Списки покупок, складені з рецептів' },
    { name: 'PDF-звіти', description: 'Картка рецепта і список покупок у форматі PDF' },
    { name: 'Профіль', description: 'Рецепти й оцінки поточного користувача' },
    { name: 'Завантаження', description: 'Завантаження зображень' },
    { name: 'Адміністрування', description: 'Модерація рецептів, користувачі, статистика' },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'token',
        description:
          'JWT у httpOnly cookie token. Cookie ставить сервер під час реєстрації і входу, вона діє 7 днів.',
      },
    },
    parameters: {
      Page: {
        name: 'page',
        in: 'query',
        description: 'Номер сторінки',
        schema: { type: 'integer', minimum: 1, default: 1 },
      },
      Limit: {
        name: 'limit',
        in: 'query',
        description: 'Кількість записів на сторінці',
        schema: { type: 'integer', minimum: 1, maximum: 48, default: 12 },
      },
      RecipeId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Ідентифікатор рецепта',
        schema: { type: 'integer', minimum: 1 },
      },
      RecipeIdOrSlug: {
        name: 'id',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор рецепта (число) або його slug, наприклад borshch. Працюють обидва варіанти.',
        schema: { type: 'string', examples: ['12', 'borshch'] },
      },
      FavoriteRecipeId: {
        name: 'recipeId',
        in: 'path',
        required: true,
        description: 'Ідентифікатор рецепта',
        schema: { type: 'integer', minimum: 1 },
      },
      CategoryId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Ідентифікатор категорії',
        schema: { type: 'integer', minimum: 1 },
      },
      IngredientId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Ідентифікатор інгредієнта',
        schema: { type: 'integer', minimum: 1 },
      },
      ShoppingListId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Ідентифікатор списку покупок',
        schema: { type: 'integer', minimum: 1 },
      },
      ShoppingListItemId: {
        name: 'itemId',
        in: 'path',
        required: true,
        description: 'Ідентифікатор пункту списку покупок',
        schema: { type: 'integer', minimum: 1 },
      },
      UserId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Ідентифікатор користувача',
        schema: { type: 'integer', minimum: 1 },
      },
    },
    responses: {
      BadRequest: {
        description: 'Некоректний запит: зламаний JSON, неправильні параметри адреси чи файл',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Unauthorized: {
        description: 'Потрібно увійти в обліковий запис',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Forbidden: {
        description: 'Недостатньо прав для цієї дії або користувача заблоковано',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      NotFound: {
        description: 'Запис не знайдено',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Conflict: {
        description: 'Дія суперечить наявним даним: запис уже існує або пов’язаний з іншими',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      PayloadTooLarge: {
        description: 'Тіло запиту завелике',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      ValidationError: {
        description: 'Помилки заповнення полів; у details перелічено поля з помилками',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      TooManyRequests: {
        description: 'Забагато спроб, потрібно трохи зачекати',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
    },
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
      PageInfo: {
        type: 'object',
        description: 'Дані для перемикача сторінок у списках',
        required: ['total', 'page', 'limit', 'pages'],
        properties: {
          total: { type: 'integer', description: 'Усього записів', example: 37 },
          page: { type: 'integer', description: 'Поточна сторінка', example: 1 },
          limit: { type: 'integer', description: 'Записів на сторінці', example: 12 },
          pages: { type: 'integer', description: 'Усього сторінок', example: 4 },
        },
      },
      User: {
        type: 'object',
        required: ['id', 'name', 'email', 'role', 'isBlocked', 'createdAt'],
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Олена Коваленко' },
          email: { type: 'string', format: 'email', example: 'olena@example.com' },
          role: { type: 'string', enum: ['USER', 'ADMIN'], description: 'Роль користувача' },
          isBlocked: { type: 'boolean', description: 'Чи заблокований обліковий запис' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      UserResponse: {
        type: 'object',
        required: ['user'],
        properties: { user: { $ref: '#/components/schemas/User' } },
      },
      UserPage: {
        allOf: [
          { $ref: '#/components/schemas/PageInfo' },
          {
            type: 'object',
            required: ['items'],
            properties: { items: { type: 'array', items: { $ref: '#/components/schemas/User' } } },
          },
        ],
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 60, example: 'Олена Коваленко' },
          email: { type: 'string', format: 'email', maxLength: 254, example: 'olena@example.com' },
          password: {
            type: 'string',
            minLength: 8,
            maxLength: 72,
            description: 'Не менше 8 символів (до 72 байтів), хоча б одна літера і одна цифра',
            example: 'borshch2024',
          },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'olena@example.com' },
          password: { type: 'string', minLength: 1, example: 'borshch2024' },
        },
      },
      UserAdminPatch: {
        type: 'object',
        description: 'Потрібно передати роль, блокування або обидва поля',
        properties: {
          role: { type: 'string', enum: ['USER', 'ADMIN'] },
          isBlocked: { type: 'boolean' },
        },
      },
      Category: {
        type: 'object',
        required: ['id', 'name', 'slug'],
        properties: {
          id: { type: 'integer', example: 3 },
          name: { type: 'string', example: 'Супи' },
          slug: { type: 'string', example: 'supy' },
          description: { type: ['string', 'null'], example: 'Гарячі й холодні супи' },
          recipeCount: { type: 'integer', description: 'Кількість рецептів у категорії' },
        },
      },
      CategoryInput: {
        type: 'object',
        description: 'Для PATCH усі поля необов’язкові',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 60, example: 'Супи' },
          slug: {
            type: 'string',
            maxLength: 80,
            pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$',
            description:
              'Малі латинські літери, цифри й дефіси; якщо не вказано, сервер створить сам',
            example: 'supy',
          },
          description: { type: ['string', 'null'], maxLength: 500 },
          sortOrder: {
            type: 'integer',
            minimum: 0,
            maximum: 1000,
            description: 'Порядок у списку',
          },
        },
      },
      Ingredient: {
        type: 'object',
        description: 'Харчова цінність вказана на 100 г продукту',
        required: ['id', 'name', 'group', 'unitKind', 'kcal', 'protein', 'fat', 'carbs'],
        properties: {
          id: { type: 'integer', example: 5 },
          name: { type: 'string', example: 'Буряк' },
          group: { type: 'string', description: 'Код групи продуктів', example: 'vegetables' },
          unitKind: {
            type: 'string',
            enum: ['MASS', 'VOLUME', 'PIECE'],
            description: 'Як зазвичай вимірюють продукт: масою, об’ємом чи штуками',
          },
          kcal: { type: 'number', example: 43 },
          protein: { type: 'number', description: 'Білки, г', example: 1.6 },
          fat: { type: 'number', description: 'Жири, г', example: 0.2 },
          carbs: { type: 'number', description: 'Вуглеводи, г', example: 9.6 },
          densityGPerMl: { type: ['number', 'null'], description: 'Густина, г/мл' },
          gramsPerPiece: { type: ['number', 'null'], description: 'Маса однієї штуки, г' },
          fdcId: {
            type: ['integer', 'null'],
            description: 'Ідентифікатор у базі USDA FoodData Central',
          },
        },
      },
      IngredientInput: {
        type: 'object',
        description: 'Для PATCH усі поля необов’язкові',
        required: ['name', 'group', 'unitKind', 'kcal', 'protein', 'fat', 'carbs'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 80, example: 'Буряк' },
          group: { type: 'string', description: 'Код групи продуктів', example: 'vegetables' },
          unitKind: { type: 'string', enum: ['MASS', 'VOLUME', 'PIECE'] },
          kcal: { type: 'number', minimum: 0, maximum: 900 },
          protein: { type: 'number', minimum: 0, maximum: 100 },
          fat: { type: 'number', minimum: 0, maximum: 100 },
          carbs: { type: 'number', minimum: 0, maximum: 100 },
          densityGPerMl: { type: ['number', 'null'], exclusiveMinimum: 0, maximum: 3 },
          gramsPerPiece: { type: ['number', 'null'], exclusiveMinimum: 0, maximum: 5000 },
          fdcId: { type: ['integer', 'null'], minimum: 1 },
        },
      },
      IngredientPage: {
        allOf: [
          { $ref: '#/components/schemas/PageInfo' },
          {
            type: 'object',
            required: ['items'],
            properties: {
              items: { type: 'array', items: { $ref: '#/components/schemas/Ingredient' } },
            },
          },
        ],
      },
      RecipeSummary: {
        type: 'object',
        description: 'Картка рецепта у списках',
        required: [
          'id',
          'slug',
          'title',
          'description',
          'category',
          'difficulty',
          'prepMinutes',
          'cookMinutes',
          'totalMinutes',
          'servings',
          'ratingAvg',
          'ratingCount',
          'status',
          'author',
          'createdAt',
        ],
        properties: {
          id: { type: 'integer', example: 12 },
          slug: { type: 'string', example: 'borshch' },
          title: { type: 'string', example: 'Борщ український' },
          description: { type: 'string', example: 'Наваристий борщ з буряком і капустою' },
          imageUrl: { type: ['string', 'null'], example: '/uploads/borshch.jpg' },
          imageCredit: { type: ['string', 'null'], description: 'Автор або джерело фото' },
          category: {
            type: 'object',
            required: ['id', 'name', 'slug'],
            properties: {
              id: { type: 'integer', example: 3 },
              name: { type: 'string', example: 'Супи' },
              slug: { type: 'string', example: 'supy' },
            },
          },
          difficulty: { type: 'string', enum: ['EASY', 'MEDIUM', 'HARD'] },
          prepMinutes: { type: 'integer', description: 'Підготовка, хв' },
          cookMinutes: { type: 'integer', description: 'Приготування, хв' },
          totalMinutes: { type: 'integer', description: 'Підготовка і приготування разом, хв' },
          servings: { type: 'integer', description: 'Кількість порцій' },
          kcalPerServing: {
            type: ['number', 'null'],
            description: 'Калорійність порції, ккал; null, якщо її не вдалося порахувати',
          },
          ratingAvg: { type: 'number', description: 'Середня оцінка', example: 4.6 },
          ratingCount: { type: 'integer', description: 'Кількість оцінок' },
          status: {
            type: 'string',
            enum: ['PENDING', 'PUBLISHED', 'REJECTED'],
            description: 'На модерації, опубліковано чи відхилено',
          },
          author: {
            type: 'object',
            required: ['id', 'name'],
            properties: {
              id: { type: 'integer' },
              name: { type: 'string', example: 'Олена Коваленко' },
            },
          },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      RecipeSummaryPage: {
        allOf: [
          { $ref: '#/components/schemas/PageInfo' },
          {
            type: 'object',
            required: ['items'],
            properties: {
              items: { type: 'array', items: { $ref: '#/components/schemas/RecipeSummary' } },
            },
          },
        ],
      },
      OwnRecipe: {
        description: 'Картка власного рецепта з причиною відхилення',
        allOf: [
          { $ref: '#/components/schemas/RecipeSummary' },
          {
            type: 'object',
            properties: {
              rejectReason: {
                type: ['string', 'null'],
                description: 'Причина відхилення модератором; null, якщо рецепт не відхилено',
              },
            },
          },
        ],
      },
      Nutrition: {
        type: 'object',
        description: 'Харчова цінність: калорії в ккал, білки, жири й вуглеводи в грамах',
        required: ['kcal', 'protein', 'fat', 'carbs'],
        properties: {
          kcal: { type: 'number', example: 320 },
          protein: { type: 'number', example: 12.5 },
          fat: { type: 'number', example: 9.8 },
          carbs: { type: 'number', example: 45.2 },
        },
      },
      RecipeIngredient: {
        type: 'object',
        description: 'Рядок інгредієнта в рецепті разом з довідковими даними про продукт',
        required: ['id', 'ingredientId', 'name', 'group', 'unit', 'quantity', 'position'],
        properties: {
          id: { type: 'integer', description: 'Ідентифікатор рядка в рецепті' },
          ingredientId: { type: 'integer', description: 'Ідентифікатор продукту в довіднику' },
          name: { type: 'string', example: 'Буряк' },
          group: { type: 'string', example: 'vegetables' },
          unit: {
            type: 'string',
            enum: ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'pcs', 'pinch', 'to_taste'],
            description: 'Одиниця виміру',
          },
          quantity: { type: ['number', 'null'], description: 'Кількість; null для «за смаком»' },
          note: { type: ['string', 'null'], example: 'дрібно нарізати' },
          position: { type: 'integer', description: 'Порядок показу' },
          unitKind: { type: 'string', enum: ['MASS', 'VOLUME', 'PIECE'] },
          kcal: { type: 'number', description: 'ккал на 100 г продукту' },
          protein: { type: 'number' },
          fat: { type: 'number' },
          carbs: { type: 'number' },
          densityGPerMl: { type: ['number', 'null'] },
          gramsPerPiece: { type: ['number', 'null'] },
        },
      },
      RecipeStep: {
        type: 'object',
        required: ['position', 'text'],
        properties: {
          position: { type: 'integer', description: 'Номер кроку', example: 1 },
          text: { type: 'string', example: 'Наріжте буряк соломкою' },
        },
      },
      RecipeDetail: {
        description:
          'Сторінка рецепта: картка, інгредієнти, кроки, харчова цінність і позначки поточного користувача',
        allOf: [
          { $ref: '#/components/schemas/RecipeSummary' },
          {
            type: 'object',
            required: ['ingredients', 'steps', 'nutrition', 'isFavorite', 'myRating', 'canEdit'],
            properties: {
              ingredients: {
                type: 'array',
                items: { $ref: '#/components/schemas/RecipeIngredient' },
              },
              steps: { type: 'array', items: { $ref: '#/components/schemas/RecipeStep' } },
              nutrition: {
                type: 'object',
                required: ['total', 'perServing'],
                properties: {
                  total: { $ref: '#/components/schemas/Nutrition' },
                  perServing: { $ref: '#/components/schemas/Nutrition' },
                },
              },
              isFavorite: { type: 'boolean', description: 'Чи в обраному поточного користувача' },
              myRating: {
                oneOf: [{ $ref: '#/components/schemas/MyRating' }, { type: 'null' }],
                description: 'Оцінка поточного користувача; null, якщо не оцінював або не увійшов',
              },
              canEdit: {
                type: 'boolean',
                description:
                  'Чи може поточний користувач змінювати рецепт (автор або адміністратор)',
              },
              rejectReason: {
                type: ['string', 'null'],
                description: 'Причина відхилення; повертається лише автору і адміністратору',
              },
            },
          },
        ],
      },
      RecipeInput: {
        type: 'object',
        required: [
          'title',
          'servings',
          'prepMinutes',
          'cookMinutes',
          'difficulty',
          'categoryId',
          'ingredients',
          'steps',
        ],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 120, example: 'Борщ український' },
          description: { type: 'string', maxLength: 2000, default: '' },
          servings: { type: 'integer', minimum: 1, maximum: 50 },
          prepMinutes: { type: 'integer', minimum: 0, maximum: 1440 },
          cookMinutes: { type: 'integer', minimum: 0, maximum: 1440 },
          difficulty: { type: 'string', enum: ['EASY', 'MEDIUM', 'HARD'] },
          categoryId: { type: 'integer', minimum: 1 },
          imageUrl: {
            type: ['string', 'null'],
            maxLength: 500,
            description: 'Шлях /uploads/… завантаженого зображення або посилання http(s)',
          },
          ingredients: {
            type: 'array',
            minItems: 1,
            maxItems: 50,
            items: { $ref: '#/components/schemas/RecipeIngredientInput' },
          },
          steps: {
            type: 'array',
            minItems: 1,
            maxItems: 30,
            items: { $ref: '#/components/schemas/RecipeStepInput' },
          },
        },
      },
      RecipeIngredientInput: {
        type: 'object',
        required: ['ingredientId', 'unit'],
        properties: {
          ingredientId: { type: 'integer', minimum: 1 },
          quantity: {
            type: ['number', 'null'],
            exclusiveMinimum: 0,
            maximum: 100000,
            description: 'Обов’язкова для всіх одиниць, крім «за смаком» (там null)',
          },
          unit: {
            type: 'string',
            enum: ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'pcs', 'pinch', 'to_taste'],
          },
          note: { type: 'string', maxLength: 100, example: 'дрібно нарізати' },
        },
      },
      RecipeStepInput: {
        type: 'object',
        required: ['text'],
        properties: {
          text: {
            type: 'string',
            minLength: 3,
            maxLength: 1000,
            example: 'Наріжте буряк соломкою',
          },
        },
      },
      RecipeRef: {
        type: 'object',
        required: ['id', 'slug', 'status'],
        properties: {
          id: { type: 'integer', example: 12 },
          slug: { type: 'string', example: 'borshch' },
          status: { type: 'string', enum: ['PENDING', 'PUBLISHED', 'REJECTED'] },
        },
      },
      ModerationInput: {
        type: 'object',
        required: ['status'],
        properties: {
          status: { type: 'string', enum: ['PUBLISHED', 'REJECTED'] },
          reason: {
            type: 'string',
            maxLength: 500,
            description: 'Причина відхилення; обов’язкова (від 3 символів), якщо status = REJECTED',
          },
        },
      },
      WhatToCookItem: {
        type: 'object',
        required: ['recipe', 'coverage', 'matched', 'missing'],
        properties: {
          recipe: { $ref: '#/components/schemas/RecipeSummary' },
          coverage: {
            type: 'number',
            minimum: 0,
            maximum: 1,
            description: 'Частка інгредієнтів рецепта, які вже є',
            example: 0.75,
          },
          matched: {
            type: 'array',
            description: 'Інгредієнти рецепта, які є в користувача',
            items: { $ref: '#/components/schemas/IngredientRef' },
          },
          missing: {
            type: 'array',
            description: 'Інгредієнти рецепта, яких бракує',
            items: { $ref: '#/components/schemas/IngredientRef' },
          },
        },
      },
      IngredientRef: {
        type: 'object',
        required: ['id', 'name'],
        properties: {
          id: { type: 'integer', example: 5 },
          name: { type: 'string', example: 'Буряк' },
        },
      },
      RatingInput: {
        type: 'object',
        required: ['value'],
        properties: {
          value: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
          comment: { type: 'string', maxLength: 1000, example: 'Смачно, зробила двічі' },
        },
      },
      MyRating: {
        type: 'object',
        required: ['value', 'comment'],
        properties: {
          value: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: ['string', 'null'] },
        },
      },
      RatingResult: {
        type: 'object',
        description: 'Нова середня оцінка рецепта і оцінка користувача',
        required: ['ratingAvg', 'ratingCount', 'myRating'],
        properties: {
          ratingAvg: { type: 'number', example: 4.6 },
          ratingCount: { type: 'integer', example: 8 },
          myRating: { $ref: '#/components/schemas/MyRating' },
        },
      },
      RatingEntry: {
        type: 'object',
        required: ['value', 'comment', 'createdAt', 'user'],
        properties: {
          value: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: ['string', 'null'] },
          createdAt: { type: 'string', format: 'date-time' },
          user: {
            type: 'object',
            required: ['id', 'name'],
            properties: {
              id: { type: 'integer' },
              name: { type: 'string', example: 'Олена Коваленко' },
            },
          },
        },
      },
      RatingPage: {
        allOf: [
          { $ref: '#/components/schemas/PageInfo' },
          {
            type: 'object',
            required: ['items'],
            properties: {
              items: { type: 'array', items: { $ref: '#/components/schemas/RatingEntry' } },
            },
          },
        ],
      },
      OwnRating: {
        type: 'object',
        required: ['value', 'comment', 'updatedAt', 'recipe'],
        properties: {
          value: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: ['string', 'null'] },
          updatedAt: { type: 'string', format: 'date-time' },
          recipe: { $ref: '#/components/schemas/RecipeSummary' },
        },
      },
      ShoppingListRecipe: {
        type: 'object',
        description: 'Рецепт, з якого складено список, і кількість порцій',
        required: ['recipeId', 'title', 'slug', 'servings'],
        properties: {
          recipeId: { type: 'integer' },
          title: { type: 'string', example: 'Борщ український' },
          slug: { type: 'string', example: 'borshch' },
          servings: { type: 'integer', minimum: 1, maximum: 50 },
        },
      },
      ShoppingListItem: {
        type: 'object',
        required: ['id', 'name', 'group', 'quantity', 'unit', 'checked', 'position'],
        properties: {
          id: { type: 'integer' },
          ingredientId: {
            type: ['integer', 'null'],
            description: 'null, якщо інгредієнт потім видалили з довідника',
          },
          name: { type: 'string', example: 'Буряк' },
          group: { type: 'string', example: 'vegetables' },
          quantity: { type: ['number', 'null'], description: 'null для «за смаком»' },
          unit: { type: 'string', example: 'g' },
          checked: { type: 'boolean', description: 'Чи куплено' },
          position: { type: 'integer' },
        },
      },
      ShoppingList: {
        type: 'object',
        required: ['id', 'title', 'createdAt', 'recipes', 'items'],
        properties: {
          id: { type: 'integer' },
          title: { type: 'string', example: 'Список покупок від 12.10.2026' },
          createdAt: { type: 'string', format: 'date-time' },
          recipes: { type: 'array', items: { $ref: '#/components/schemas/ShoppingListRecipe' } },
          items: { type: 'array', items: { $ref: '#/components/schemas/ShoppingListItem' } },
        },
      },
      ShoppingListSummary: {
        type: 'object',
        description: 'Список покупок без пунктів, лише їхня кількість',
        required: ['id', 'title', 'createdAt', 'recipes', 'itemCount', 'checkedCount'],
        properties: {
          id: { type: 'integer' },
          title: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          recipes: { type: 'array', items: { $ref: '#/components/schemas/ShoppingListRecipe' } },
          itemCount: { type: 'integer', description: 'Усього пунктів' },
          checkedCount: { type: 'integer', description: 'Скільки пунктів уже куплено' },
        },
      },
      ShoppingListInput: {
        type: 'object',
        required: ['recipes'],
        properties: {
          title: {
            type: 'string',
            maxLength: 100,
            description: 'Назва списку; якщо не вказано, сервер підставить назву з датою',
          },
          recipes: {
            type: 'array',
            minItems: 1,
            maxItems: 20,
            description: 'Рецепти без повторів',
            items: {
              type: 'object',
              required: ['recipeId', 'servings'],
              properties: {
                recipeId: { type: 'integer', minimum: 1 },
                servings: { type: 'integer', minimum: 1, maximum: 50 },
              },
            },
          },
        },
      },
      ShoppingListItemPatch: {
        type: 'object',
        required: ['checked'],
        properties: { checked: { type: 'boolean', description: 'true — куплено' } },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Сервіс'],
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
    '/auth/register': {
      post: {
        tags: ['Автентифікація'],
        summary: 'Реєстрація нового користувача',
        description:
          'Створює обліковий запис і одразу входить у нього: сервер ставить cookie token.',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } },
          },
        },
        responses: {
          201: {
            description: 'Користувача створено',
            headers: {
              'Set-Cookie': {
                description: 'JWT у httpOnly cookie token',
                schema: { type: 'string' },
              },
            },
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/UserResponse' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
          429: { $ref: '#/components/responses/TooManyRequests' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Автентифікація'],
        summary: 'Вхід в обліковий запис',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } } },
        },
        responses: {
          200: {
            description: 'Вхід виконано',
            headers: {
              'Set-Cookie': {
                description: 'JWT у httpOnly cookie token',
                schema: { type: 'string' },
              },
            },
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/UserResponse' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          422: { $ref: '#/components/responses/ValidationError' },
          429: { $ref: '#/components/responses/TooManyRequests' },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Автентифікація'],
        summary: 'Вихід з облікового запису',
        description: 'Видаляє cookie token.',
        responses: { 204: { description: 'Вихід виконано' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Автентифікація'],
        summary: 'Поточний користувач',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Користувач, який увійшов',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/UserResponse' } },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/categories': {
      get: {
        tags: ['Категорії'],
        summary: 'Список категорій',
        responses: {
          200: {
            description: 'Категорії з кількістю рецептів',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Category' } },
              },
            },
          },
        },
      },
      post: {
        tags: ['Категорії'],
        summary: 'Створення категорії',
        description: 'Лише для адміністратора.',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CategoryInput' } },
          },
        },
        responses: {
          201: {
            description: 'Категорію створено',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Category' } } },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/categories/{id}': {
      patch: {
        tags: ['Категорії'],
        summary: 'Зміна категорії',
        description: 'Лише для адміністратора. Можна передати лише ті поля, які змінюються.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/CategoryId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CategoryInput' } },
          },
        },
        responses: {
          200: {
            description: 'Категорію змінено',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Category' } } },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
      delete: {
        tags: ['Категорії'],
        summary: 'Видалення категорії',
        description: 'Лише для адміністратора. Категорію, у якій є рецепти, видалити не можна.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/CategoryId' }],
        responses: {
          204: { description: 'Категорію видалено' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },
    '/ingredients': {
      get: {
        tags: ['Інгредієнти'],
        summary: 'Список інгредієнтів',
        parameters: [
          {
            name: 'q',
            in: 'query',
            description: 'Частина назви інгредієнта',
            schema: { type: 'string' },
          },
          {
            name: 'group',
            in: 'query',
            description: 'Код групи продуктів, наприклад vegetables',
            schema: { type: 'string' },
          },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: {
          200: {
            description: 'Сторінка інгредієнтів',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/IngredientPage' } },
            },
          },
        },
      },
      post: {
        tags: ['Інгредієнти'],
        summary: 'Створення інгредієнта',
        description: 'Лише для адміністратора.',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/IngredientInput' } },
          },
        },
        responses: {
          201: {
            description: 'Інгредієнт створено',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Ingredient' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/ingredients/{id}': {
      get: {
        tags: ['Інгредієнти'],
        summary: 'Інгредієнт за ідентифікатором',
        parameters: [{ $ref: '#/components/parameters/IngredientId' }],
        responses: {
          200: {
            description: 'Інгредієнт',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Ingredient' } },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        tags: ['Інгредієнти'],
        summary: 'Зміна інгредієнта',
        description: 'Лише для адміністратора. Можна передати лише ті поля, які змінюються.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/IngredientId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/IngredientInput' } },
          },
        },
        responses: {
          200: {
            description: 'Інгредієнт змінено',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/Ingredient' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
      delete: {
        tags: ['Інгредієнти'],
        summary: 'Видалення інгредієнта',
        description: 'Лише для адміністратора. Інгредієнт, який є в рецептах, видалити не можна.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/IngredientId' }],
        responses: {
          204: { description: 'Інгредієнт видалено' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
        },
      },
    },
    '/recipes': {
      get: {
        tags: ['Пошук'],
        summary: 'Пошук опублікованих рецептів',
        description:
          'Усі параметри необов’язкові. Порожній параметр дорівнює відсутньому. Результат розбито на сторінки.',
        parameters: [
          {
            name: 'q',
            in: 'query',
            description: 'Текст запиту: шукає в назві, інгредієнтах і описі',
            schema: { type: 'string', maxLength: 100 },
          },
          {
            name: 'category',
            in: 'query',
            description: 'Slug категорії',
            schema: { type: 'string', example: 'supy' },
          },
          {
            name: 'include',
            in: 'query',
            description: 'Ідентифікатори інгредієнтів через кому: у рецепті мають бути всі',
            schema: { type: 'string', example: '1,2' },
          },
          {
            name: 'exclude',
            in: 'query',
            description: 'Ідентифікатори інгредієнтів через кому: у рецепті не має бути жодного',
            schema: { type: 'string', example: '7,9' },
          },
          {
            name: 'maxTime',
            in: 'query',
            description: 'Найбільший сумарний час (підготовка і приготування), хв',
            schema: { type: 'integer', minimum: 1, maximum: 2880 },
          },
          {
            name: 'kcalMin',
            in: 'query',
            description: 'Найменша калорійність порції, ккал',
            schema: { type: 'number', minimum: 0, maximum: 5000 },
          },
          {
            name: 'kcalMax',
            in: 'query',
            description: 'Найбільша калорійність порції, ккал; не менша за kcalMin',
            schema: { type: 'number', minimum: 0, maximum: 5000 },
          },
          {
            name: 'difficulty',
            in: 'query',
            description: 'Складність через кому: EASY, MEDIUM, HARD',
            schema: { type: 'string', example: 'EASY,MEDIUM' },
          },
          {
            name: 'minRating',
            in: 'query',
            description: 'Найменша середня оцінка',
            schema: { type: 'number', minimum: 0, maximum: 5 },
          },
          {
            name: 'sort',
            in: 'query',
            description: 'Сортування: за релевантністю, рейтингом, часом, калорійністю чи новизною',
            schema: {
              type: 'string',
              enum: ['relevance', 'rating', 'time', 'kcal', 'newest'],
              default: 'relevance',
            },
          },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: {
          200: {
            description: 'Сторінка рецептів',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RecipeSummaryPage' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
        },
      },
      post: {
        tags: ['Рецепти'],
        summary: 'Створення рецепта',
        description: 'Новий рецепт потрапляє на модерацію зі статусом PENDING.',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RecipeInput' } } },
        },
        responses: {
          201: {
            description: 'Рецепт створено',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RecipeRef' } } },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/recipes/what-to-cook': {
      get: {
        tags: ['Пошук'],
        summary: 'Що приготувати з наявних продуктів',
        description:
          'Повертає опубліковані рецепти, для яких уже є достатня частка інгредієнтів, від найповніших до найменш повних.',
        parameters: [
          {
            name: 'have',
            in: 'query',
            required: true,
            description: 'Ідентифікатори наявних інгредієнтів через кому (від 1 до 100)',
            schema: { type: 'string', example: '1,2,5' },
          },
          {
            name: 'minCoverage',
            in: 'query',
            description: 'Найменша частка інгредієнтів рецепта, які вже є',
            schema: { type: 'number', minimum: 0, maximum: 1, default: 0.5 },
          },
        ],
        responses: {
          200: {
            description: 'Рецепти з переліком наявних і відсутніх інгредієнтів',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/WhatToCookItem' } },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
        },
      },
    },
    '/recipes/{id}': {
      get: {
        tags: ['Рецепти'],
        summary: 'Сторінка рецепта',
        description:
          'Опублікований рецепт бачать усі, неопублікований — лише автор і адміністратор. Для користувача, який увійшов, повертаються ще й позначки обраного та його оцінка.',
        security: [{}, { cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/RecipeIdOrSlug' }],
        responses: {
          200: {
            description: 'Рецепт',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RecipeDetail' } },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        tags: ['Рецепти'],
        summary: 'Зміна рецепта',
        description: 'Лише для автора і адміністратора. Передається повний рецепт.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/RecipeId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RecipeInput' } } },
        },
        responses: {
          200: {
            description: 'Рецепт змінено',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RecipeRef' } } },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
      delete: {
        tags: ['Рецепти'],
        summary: 'Видалення рецепта',
        description: 'Лише для автора і адміністратора.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/RecipeId' }],
        responses: {
          204: { description: 'Рецепт видалено' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/recipes/{id}/pdf': {
      get: {
        tags: ['PDF-звіти'],
        summary: 'Картка рецепта у PDF',
        description:
          'Гість отримує PDF опублікованого рецепта, автор і адміністратор — ще й неопублікованого. Кількості інгредієнтів перераховуються на вказану кількість порцій.',
        security: [{}, { cookieAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/RecipeId' },
          {
            name: 'servings',
            in: 'query',
            description: 'Кількість порцій; якщо не вказано, береться кількість порцій з рецепта',
            schema: { type: 'integer', minimum: 1, maximum: 50 },
          },
        ],
        responses: {
          200: {
            description: 'PDF-файл',
            headers: {
              'Content-Disposition': {
                description: 'attachment з назвою файлу',
                schema: { type: 'string' },
              },
            },
            content: {
              'application/pdf': {
                schema: { type: 'string', contentMediaType: 'application/pdf' },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/recipes/{id}/rating': {
      put: {
        tags: ['Оцінки'],
        summary: 'Поставити або змінити свою оцінку',
        description:
          'Одна оцінка на користувача: нова замінює попередню разом з коментарем. Оцінити можна лише опублікований рецепт, який не є власним.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/RecipeId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RatingInput' } } },
        },
        responses: {
          200: {
            description: 'Оцінку збережено',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RatingResult' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: {
            description:
              'Власний рецепт оцінити не можна (код OWN_RECIPE) або користувача заблоковано (код USER_BLOCKED)',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
      delete: {
        tags: ['Оцінки'],
        summary: 'Прибрати свою оцінку',
        description: 'Повторне видалення нічого не змінює і помилки не дає.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/RecipeId' }],
        responses: {
          204: { description: 'Оцінку прибрано' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/recipes/{id}/ratings': {
      get: {
        tags: ['Оцінки'],
        summary: 'Оцінки рецепта',
        description:
          'Спочатку нові. Оцінки неопублікованого рецепта бачать лише автор і адміністратор.',
        security: [{}, { cookieAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/RecipeId' },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: {
          200: {
            description: 'Сторінка оцінок',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RatingPage' } },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/uploads/image': {
      post: {
        tags: ['Завантаження'],
        summary: 'Завантаження зображення',
        description:
          'Файл у форматі JPEG, PNG або WebP розміром до 5 МБ. Повернутий url можна вказати в imageUrl рецепта.',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: {
                  image: {
                    type: 'string',
                    contentMediaType: 'application/octet-stream',
                    description: 'Файл зображення',
                  },
                },
              },
              encoding: { image: { contentType: 'image/jpeg, image/png, image/webp' } },
            },
          },
        },
        responses: {
          201: {
            description: 'Зображення збережено',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['url'],
                  properties: { url: { type: 'string', example: '/uploads/3f9c1a7e.jpg' } },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          413: { $ref: '#/components/responses/PayloadTooLarge' },
        },
      },
    },
    '/favorites': {
      get: {
        tags: ['Обране'],
        summary: 'Обрані рецепти',
        description: 'Спочатку нещодавно додані. Рецепти, зняті з публікації, не показуються.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Обрані рецепти',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/RecipeSummary' } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/favorites/{recipeId}': {
      post: {
        tags: ['Обране'],
        summary: 'Додати рецепт в обране',
        description: 'Додати можна лише опублікований рецепт. Повторне додавання помилки не дає.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/FavoriteRecipeId' }],
        responses: {
          201: { description: 'Рецепт в обраному' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Обране'],
        summary: 'Прибрати рецепт з обраного',
        description: 'Якщо рецепта в обраному не було, помилки немає.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/FavoriteRecipeId' }],
        responses: {
          204: { description: 'Рецепта немає в обраному' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/shopping-lists': {
      get: {
        tags: ['Списки покупок'],
        summary: 'Мої списки покупок',
        description:
          'Спочатку нові. У списку лише кількість пунктів, самі пункти — у GET /shopping-lists/{id}.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Списки покупок користувача',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/ShoppingListSummary' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
      post: {
        tags: ['Списки покупок'],
        summary: 'Створення списку покупок з рецептів',
        description:
          'Пункти складаються автоматично: кожен рецепт перераховується на вказану кількість порцій, однакові інгредієнти різних рецептів сумуються.',
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ShoppingListInput' } },
          },
        },
        responses: {
          201: {
            description: 'Список створено',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ShoppingList' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/shopping-lists/{id}': {
      get: {
        tags: ['Списки покупок'],
        summary: 'Список покупок з пунктами',
        description: 'Чужий список недоступний: у відповідь 404, а не 403.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ShoppingListId' }],
        responses: {
          200: {
            description: 'Список покупок',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ShoppingList' } },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Списки покупок'],
        summary: 'Видалення списку покупок',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ShoppingListId' }],
        responses: {
          204: { description: 'Список видалено' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/shopping-lists/{id}/items/{itemId}': {
      patch: {
        tags: ['Списки покупок'],
        summary: 'Позначити пункт купленим або зняти позначку',
        security: [{ cookieAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/ShoppingListId' },
          { $ref: '#/components/parameters/ShoppingListItemId' },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ShoppingListItemPatch' } },
          },
        },
        responses: {
          200: {
            description: 'Пункт змінено',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ShoppingListItem' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/shopping-lists/{id}/pdf': {
      get: {
        tags: ['PDF-звіти'],
        summary: 'Список покупок у PDF',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/ShoppingListId' }],
        responses: {
          200: {
            description: 'PDF-файл',
            headers: {
              'Content-Disposition': {
                description: 'attachment з назвою файлу',
                schema: { type: 'string' },
              },
            },
            content: {
              'application/pdf': {
                schema: { type: 'string', contentMediaType: 'application/pdf' },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/users/me/recipes': {
      get: {
        tags: ['Профіль'],
        summary: 'Мої рецепти',
        description:
          'Власні рецепти в будь-якому статусі, спочатку нові. Для відхилених є причина відхилення.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Рецепти користувача',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/OwnRecipe' } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/users/me/ratings': {
      get: {
        tags: ['Профіль'],
        summary: 'Мої оцінки',
        description: 'Оцінки опублікованих рецептів, спочатку змінені останніми.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Оцінки користувача з рецептами',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/OwnRating' } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/admin/recipes': {
      get: {
        tags: ['Адміністрування'],
        summary: 'Рецепти для модерації',
        description: 'Лише для адміністратора.',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            description: 'Показати лише рецепти з таким статусом',
            schema: { type: 'string', enum: ['PENDING', 'PUBLISHED', 'REJECTED'] },
          },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: {
          200: {
            description: 'Сторінка рецептів',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/RecipeSummaryPage' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/admin/recipes/{id}/status': {
      patch: {
        tags: ['Адміністрування'],
        summary: 'Рішення модератора щодо рецепта',
        description: 'Лише для адміністратора. Опублікувати рецепт або відхилити його з причиною.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/RecipeId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ModerationInput' } },
          },
        },
        responses: {
          200: {
            description: 'Статус змінено',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RecipeRef' } } },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/admin/users': {
      get: {
        tags: ['Адміністрування'],
        summary: 'Користувачі',
        description: 'Лише для адміністратора.',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'q',
            in: 'query',
            description: 'Частина імені або пошти',
            schema: { type: 'string' },
          },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: {
          200: {
            description: 'Сторінка користувачів',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/UserPage' } } },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/admin/users/{id}': {
      patch: {
        tags: ['Адміністрування'],
        summary: 'Зміна ролі або блокування користувача',
        description: 'Лише для адміністратора. Змінити власний обліковий запис не можна.',
        security: [{ cookieAuth: [] }],
        parameters: [{ $ref: '#/components/parameters/UserId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UserAdminPatch' } },
          },
        },
        responses: {
          200: {
            description: 'Користувача змінено',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: { $ref: '#/components/responses/Conflict' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },
    '/admin/stats': {
      get: {
        tags: ['Адміністрування'],
        summary: 'Статистика сайту',
        description: 'Лише для адміністратора.',
        security: [{ cookieAuth: [] }],
        responses: {
          200: {
            description: 'Зведена статистика сайту',
            content: { 'application/json': { schema: { type: 'object' } } },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
  },
};
