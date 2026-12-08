// Відповідь з помилкою у загальному форматі Error; в описі названо коди помилок (поле code)
const errorResponse = (description) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
});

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
        description:
          'Номер сторінки. Нерозпізнане значення замінюється на 1; лише в пошуку рецептів (GET /recipes) воно дає 400',
        schema: { type: 'integer', minimum: 1, default: 1 },
      },
      Limit: {
        name: 'limit',
        in: 'query',
        description:
          'Кількість записів на сторінці. Значення понад 48 зводиться до 48, а нерозпізнане замінюється на 12; лише в пошуку рецептів (GET /recipes) такі значення дають 400',
        schema: { type: 'integer', minimum: 1, maximum: 48, default: 12 },
      },
      RecipeId: {
        name: 'id',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор рецепта: додатне ціле число без нулів попереду. Інше значення дає 400',
        schema: { type: 'integer', minimum: 1 },
      },
      RecipeIdOrSlug: {
        name: 'id',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор рецепта або його slug, наприклад borshch. Значення лише з цифр вважається ідентифікатором (0, 007 і завелике число дають 400), будь-яке інше — slug (невідомий дає 404)',
        schema: { type: 'string', examples: ['12', 'borshch'] },
      },
      FavoriteRecipeId: {
        name: 'recipeId',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор рецепта: додатне ціле число без нулів попереду. Інше значення дає 400',
        schema: { type: 'integer', minimum: 1 },
      },
      CategoryId: {
        name: 'id',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор категорії: додатне ціле число без нулів попереду. Інше значення дає 400',
        schema: { type: 'integer', minimum: 1 },
      },
      IngredientId: {
        name: 'id',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор інгредієнта: додатне ціле число без нулів попереду. Інше значення дає 400',
        schema: { type: 'integer', minimum: 1 },
      },
      ShoppingListId: {
        name: 'id',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор списку покупок: додатне ціле число без нулів попереду. Інше значення дає 400',
        schema: { type: 'integer', minimum: 1 },
      },
      ShoppingListItemId: {
        name: 'itemId',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор пункту списку покупок: додатне ціле число без нулів попереду. Інше значення дає 400',
        schema: { type: 'integer', minimum: 1 },
      },
      UserId: {
        name: 'id',
        in: 'path',
        required: true,
        description:
          'Ідентифікатор користувача: додатне ціле число без нулів попереду. Інше значення дає 400',
        schema: { type: 'integer', minimum: 1 },
      },
    },
    responses: {
      BadRequest: errorResponse(
        'Некоректний запит: неправильний ідентифікатор чи параметри адреси (BAD_REQUEST, для параметрів запиту з переліком у details) або зламаний JSON (INVALID_JSON)',
      ),
      Unauthorized: errorResponse('Потрібно увійти в обліковий запис (UNAUTHORIZED)'),
      Blocked: errorResponse('Обліковий запис заблоковано адміністратором (USER_BLOCKED)'),
      Forbidden: errorResponse(
        'Недостатньо прав для цієї дії (FORBIDDEN) або обліковий запис заблоковано (USER_BLOCKED)',
      ),
      NotFound: errorResponse('Запис не знайдено (NOT_FOUND)'),
      PayloadTooLarge: errorResponse('Тіло запиту завелике, ліміт 1 МБ (PAYLOAD_TOO_LARGE)'),
      ValidationError: errorResponse(
        'Помилки заповнення полів (VALIDATION_ERROR); у details перелічено поля з помилками',
      ),
      TooManyRequests: errorResponse(
        'Забагато спроб входу чи реєстрації, потрібно трохи зачекати (TOO_MANY_REQUESTS)',
      ),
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
              code: {
                type: 'string',
                description: 'Код помилки, за яким клієнт відрізняє причини з одним статусом',
                example: 'NOT_FOUND',
              },
              message: { type: 'string', example: 'Рецепт не знайдено' },
              details: {
                type: 'array',
                description:
                  'Перелік помилок за місцем у запиті: поля форми (VALIDATION_ERROR), параметри запиту (BAD_REQUEST) або рецепти, яких немає, під час створення списку покупок (NOT_FOUND). В інших відповідях поля немає',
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
        minProperties: 1,
        properties: {
          role: { type: 'string', enum: ['USER', 'ADMIN'] },
          isBlocked: { type: 'boolean' },
        },
      },
      ProductGroup: {
        type: 'string',
        description: 'Код групи продуктів',
        enum: [
          'vegetables',
          'fruits',
          'meat',
          'fish',
          'dairy_eggs',
          'grains_flour',
          'pasta',
          'bread',
          'grocery',
          'oils_fats',
          'spices',
          'sauces',
          'nuts_seeds',
          'drinks',
          'other',
        ],
        example: 'vegetables',
      },
      Unit: {
        type: 'string',
        description: 'Одиниця виміру',
        enum: ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'pcs', 'pinch', 'to_taste'],
      },
      Category: {
        type: 'object',
        required: ['id', 'name', 'slug', 'description', 'sortOrder', 'recipeCount'],
        properties: {
          id: { type: 'integer', example: 3 },
          name: { type: 'string', example: 'Супи' },
          slug: { type: 'string', example: 'supy' },
          description: { type: ['string', 'null'], example: 'Гарячі й холодні супи' },
          sortOrder: { type: 'integer', description: 'Порядок у списку' },
          recipeCount: {
            type: 'integer',
            description: 'Кількість опублікованих рецептів у категорії',
          },
        },
      },
      CategoryPatch: {
        type: 'object',
        description: 'Усі поля необов’язкові: змінюються лише передані',
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 60, example: 'Супи' },
          slug: {
            type: 'string',
            maxLength: 80,
            pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$',
            description:
              'Малі латинські літери, цифри й дефіси; якщо не вказано (порожній рядок і null теж), сервер створить сам з назви',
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
      CategoryInput: {
        description: 'Назва обов’язкова',
        allOf: [{ $ref: '#/components/schemas/CategoryPatch' }, { required: ['name'] }],
      },
      Ingredient: {
        type: 'object',
        description: 'Харчова цінність вказана на 100 г продукту',
        required: [
          'id',
          'name',
          'group',
          'unitKind',
          'kcal',
          'protein',
          'fat',
          'carbs',
          'densityGPerMl',
          'gramsPerPiece',
          'fdcId',
        ],
        properties: {
          id: { type: 'integer', example: 5 },
          name: { type: 'string', example: 'Буряк' },
          group: { $ref: '#/components/schemas/ProductGroup' },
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
      IngredientPatch: {
        type: 'object',
        description: 'Усі поля необов’язкові: змінюються лише передані',
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 80, example: 'Буряк' },
          group: { $ref: '#/components/schemas/ProductGroup' },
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
      IngredientInput: {
        description: 'Назва, група, спосіб вимірювання і харчова цінність обов’язкові',
        allOf: [
          { $ref: '#/components/schemas/IngredientPatch' },
          { required: ['name', 'group', 'unitKind', 'kcal', 'protein', 'fat', 'carbs'] },
        ],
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
          'imageUrl',
          'thumbUrl',
          'imageCredit',
          'category',
          'difficulty',
          'prepMinutes',
          'cookMinutes',
          'totalMinutes',
          'servings',
          'kcalPerServing',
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
          imageUrl: {
            type: ['string', 'null'],
            description: 'Шлях до фото на цьому сервері; null, якщо фото немає',
            example: '/uploads/borshch.jpg',
          },
          thumbUrl: {
            type: ['string', 'null'],
            description:
              'Зменшена копія фото для карток (WebP шириною 640 px). Є лише у фото демонстраційних рецептів: /uploads/seed/<назва>.jpg → /uploads/seed/thumbs/<назва>.webp; для завантажених фото та рецептів без фото null, тоді картка показує imageUrl',
            // У прикладі imageUrl – завантажене фото, тож зменшеної копії немає
            example: null,
          },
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
          ratingAvg: {
            type: 'number',
            description: 'Середня оцінка до двох знаків; 0, якщо оцінок немає',
            example: 4.6,
          },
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
            required: ['rejectReason'],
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
        required: [
          'id',
          'ingredientId',
          'name',
          'group',
          'unit',
          'quantity',
          'note',
          'position',
          'unitKind',
          'kcal',
          'protein',
          'fat',
          'carbs',
          'densityGPerMl',
          'gramsPerPiece',
        ],
        properties: {
          id: { type: 'integer', description: 'Ідентифікатор рядка в рецепті' },
          ingredientId: { type: 'integer', description: 'Ідентифікатор продукту в довіднику' },
          name: { type: 'string', example: 'Буряк' },
          group: { $ref: '#/components/schemas/ProductGroup' },
          unit: { $ref: '#/components/schemas/Unit' },
          quantity: { type: ['number', 'null'], description: 'Кількість; null для «за смаком»' },
          note: { type: ['string', 'null'], example: 'дрібно нарізати' },
          position: { type: 'integer', description: 'Порядок показу' },
          unitKind: { type: 'string', enum: ['MASS', 'VOLUME', 'PIECE'] },
          kcal: { type: 'number', description: 'ккал на 100 г продукту' },
          protein: { type: 'number', description: 'Білки на 100 г продукту, г' },
          fat: { type: 'number', description: 'Жири на 100 г продукту, г' },
          carbs: { type: 'number', description: 'Вуглеводи на 100 г продукту, г' },
          densityGPerMl: { type: ['number', 'null'], description: 'Густина, г/мл' },
          gramsPerPiece: { type: ['number', 'null'], description: 'Маса однієї штуки, г' },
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
                required: ['total', 'perServing', 'unknown'],
                properties: {
                  total: { $ref: '#/components/schemas/Nutrition' },
                  perServing: { $ref: '#/components/schemas/Nutrition' },
                  unknown: {
                    type: 'array',
                    items: { type: 'string' },
                    description:
                      'Інгредієнти, які не вдалося перевести в грами (немає маси штуки чи густини): у total і perServing вони не враховані. Порожній масив, якщо враховано все',
                    example: ['лавровий лист'],
                  },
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
            pattern: '^(?!.*\\.\\.)/uploads/(?:seed/)?[A-Za-z0-9][A-Za-z0-9._-]*$',
            description:
              'Шлях /uploads/<ім’я файлу> зображення, завантаженого через POST /uploads/image, або /uploads/seed/<ім’я файлу> зображення демонстраційних рецептів. Посилання на сторонні сайти не приймаються; порожній рядок означає, що фото немає',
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
            minimum: 0.001,
            maximum: 100000,
            multipleOf: 0.001,
            description:
              'Обов’язкова для всіх одиниць, крім «за смаком» (там null); не більше трьох знаків після коми',
          },
          unit: { $ref: '#/components/schemas/Unit' },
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
        description: 'Рецепт після створення чи зміни',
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
      ModerationResult: {
        type: 'object',
        description: 'Рецепт після рішення модератора',
        required: ['id', 'status', 'rejectReason'],
        properties: {
          id: { type: 'integer', example: 12 },
          status: { type: 'string', enum: ['PUBLISHED', 'REJECTED'] },
          rejectReason: {
            type: ['string', 'null'],
            description: 'Причина відхилення; null, якщо рецепт опубліковано',
          },
        },
      },
      AdminRecipe: {
        type: 'object',
        description: 'Рецепт у списку модерації',
        required: [
          'id',
          'slug',
          'title',
          'status',
          'rejectReason',
          'imageUrl',
          'thumbUrl',
          'author',
          'category',
          'createdAt',
          'updatedAt',
        ],
        properties: {
          id: { type: 'integer', example: 12 },
          slug: { type: 'string', example: 'borshch' },
          title: { type: 'string', example: 'Борщ український' },
          status: { type: 'string', enum: ['PENDING', 'PUBLISHED', 'REJECTED'] },
          rejectReason: { type: ['string', 'null'], description: 'Причина відхилення' },
          imageUrl: { type: ['string', 'null'], example: '/uploads/borshch.jpg' },
          thumbUrl: {
            type: ['string', 'null'],
            description:
              'Зменшена копія фото для мініатюри, за тим самим правилом, що й у RecipeSummary; null, якщо копії немає, тоді мініатюра показує imageUrl',
            example: null,
          },
          author: {
            type: 'object',
            required: ['id', 'name'],
            properties: {
              id: { type: 'integer' },
              name: { type: 'string', example: 'Олена Коваленко' },
            },
          },
          category: {
            type: 'object',
            required: ['id', 'name'],
            properties: {
              id: { type: 'integer', example: 3 },
              name: { type: 'string', example: 'Супи' },
            },
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time', description: 'Остання зміна рецепта' },
        },
      },
      AdminRecipePage: {
        allOf: [
          { $ref: '#/components/schemas/PageInfo' },
          {
            type: 'object',
            required: ['items'],
            properties: {
              items: { type: 'array', items: { $ref: '#/components/schemas/AdminRecipe' } },
            },
          },
        ],
      },
      AdminStats: {
        type: 'object',
        description: 'Лічильники сайту',
        required: [
          'users',
          'admins',
          'blockedUsers',
          'recipes',
          'ratings',
          'ingredients',
          'categories',
        ],
        properties: {
          users: { type: 'integer', description: 'Усього користувачів' },
          admins: { type: 'integer', description: 'З них адміністраторів' },
          blockedUsers: { type: 'integer', description: 'Заблокованих користувачів' },
          recipes: {
            type: 'object',
            description: 'Кількість рецептів за статусами',
            required: ['PUBLISHED', 'PENDING', 'REJECTED'],
            properties: {
              PUBLISHED: { type: 'integer' },
              PENDING: { type: 'integer' },
              REJECTED: { type: 'integer' },
            },
          },
          ratings: { type: 'integer', description: 'Усього оцінок' },
          ingredients: { type: 'integer', description: 'Інгредієнтів у довіднику' },
          categories: { type: 'integer', description: 'Категорій' },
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
        required: [
          'id',
          'ingredientId',
          'name',
          'group',
          'quantity',
          'unit',
          'checked',
          'position',
        ],
        properties: {
          id: { type: 'integer' },
          ingredientId: {
            type: ['integer', 'null'],
            description: 'null, якщо інгредієнт потім видалили з довідника',
          },
          name: { type: 'string', example: 'Буряк' },
          group: { $ref: '#/components/schemas/ProductGroup' },
          quantity: { type: ['number', 'null'], description: 'null для «за смаком»' },
          unit: { $ref: '#/components/schemas/Unit' },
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
                  required: ['status', 'db', 'uptime'],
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
                  required: ['status', 'db', 'uptime'],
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
          409: errorResponse('Користувач з такою поштою вже зареєстрований (EMAIL_TAKEN)'),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          401: errorResponse('Неправильна пошта або пароль (INVALID_CREDENTIALS)'),
          403: { $ref: '#/components/responses/Blocked' },
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
        responses: {
          204: {
            description: 'Вихід виконано',
            headers: {
              'Set-Cookie': {
                description: 'Порожня cookie token, яка видаляє попередню',
                schema: { type: 'string' },
              },
            },
          },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Автентифікація'],
        summary: 'Поточний користувач',
        description:
          'Для гостя й для недійсного чи простроченого токена — 200 і { "user": null }, а недійсна cookie token видаляється.',
        security: [{}, { cookieAuth: [] }],
        responses: {
          200: {
            description: 'Користувач, який увійшов, або null для гостя',
            headers: {
              'Set-Cookie': {
                description: 'Лише для недійсного токена: порожня cookie token, яка видаляє його',
                schema: { type: 'string' },
              },
            },
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['user'],
                  properties: {
                    user: { oneOf: [{ $ref: '#/components/schemas/User' }, { type: 'null' }] },
                  },
                },
              },
            },
          },
          403: { $ref: '#/components/responses/Blocked' },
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
          409: errorResponse('Категорія з такою назвою або адресою вже існує (NAME_TAKEN)'),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
            'application/json': { schema: { $ref: '#/components/schemas/CategoryPatch' } },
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
          409: errorResponse('Категорія з такою назвою або адресою вже існує (NAME_TAKEN)'),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: errorResponse('У категорії є рецепти, тому її не можна видалити (CATEGORY_IN_USE)'),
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
            description: 'Частина назви інгредієнта, без урахування регістру',
            schema: { type: 'string' },
          },
          {
            name: 'group',
            in: 'query',
            description: 'Код групи продуктів; невідомий код дає 400',
            schema: { $ref: '#/components/schemas/ProductGroup' },
          },
          {
            name: 'names',
            in: 'query',
            description:
              'Точні назви інгредієнтів через кому, від 1 до 48, без урахування регістру; разом із limit=48 усі знайдені приходять однією сторінкою',
            schema: { type: 'string' },
          },
          {
            name: 'ids',
            in: 'query',
            description:
              'Додатні цілі id інгредієнтів через кому, від 1 до 48; разом із limit=48 усі знайдені приходять однією сторінкою',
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
          400: { $ref: '#/components/responses/BadRequest' },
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
          409: errorResponse('Інгредієнт з такою назвою вже є в довіднику (NAME_TAKEN)'),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          400: { $ref: '#/components/responses/BadRequest' },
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
            'application/json': { schema: { $ref: '#/components/schemas/IngredientPatch' } },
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
          409: errorResponse('Інгредієнт з такою назвою вже є в довіднику (NAME_TAKEN)'),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          409: errorResponse(
            'Інгредієнт використовується в рецептах, тому його не можна видалити (INGREDIENT_IN_USE)',
          ),
        },
      },
    },
    '/recipes': {
      get: {
        tags: ['Пошук'],
        summary: 'Пошук опублікованих рецептів',
        description:
          'Усі параметри необов’язкові. Порожній параметр дорівнює відсутньому. Результат розбито на сторінки. Значення поза вказаними межами дають 400 з переліком у details.',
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
            schema: {
              type: 'string',
              maxLength: 80,
              pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$',
              example: 'supy',
            },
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
          403: { $ref: '#/components/responses/Blocked' },
          409: errorResponse(
            'Одночасний запит зайняв той самий slug або видалив категорію чи інгредієнт (CONFLICT)',
          ),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          400: { $ref: '#/components/responses/BadRequest' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        tags: ['Рецепти'],
        summary: 'Зміна рецепта',
        description:
          'Лише для автора і адміністратора. Передається повний рецепт. Зміни автора знову йдуть на модерацію (статус PENDING, причина відхилення стирається), адміністратор зберігає статус.',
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
          409: errorResponse(
            'Одночасний запит зайняв той самий slug або видалив категорію чи інгредієнт (CONFLICT)',
          ),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          400: { $ref: '#/components/responses/BadRequest' },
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
          'Гість отримує PDF опублікованого рецепта, автор і адміністратор — ще й неопублікованого. Кількості інгредієнтів перераховуються на вказану кількість порцій. Якщо фото рецепта вставити не вдається, PDF будується без нього.',
        security: [{}, { cookieAuth: [] }],
        parameters: [
          { $ref: '#/components/parameters/RecipeIdOrSlug' },
          {
            name: 'servings',
            in: 'query',
            description:
              'Кількість порцій, лише цифри; якщо не вказано, береться кількість порцій з рецепта. Інше значення дає 400',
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
          403: errorResponse(
            'Власний рецепт оцінити не можна (OWN_RECIPE) або обліковий запис заблоковано (USER_BLOCKED)',
          ),
          404: errorResponse('Рецепта немає або це чужий неопублікований рецепт (NOT_FOUND)'),
          409: errorResponse('Адміністратор намагається оцінити неопублікований рецепт (CONFLICT)'),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Blocked' },
          404: errorResponse('Рецепта немає або це чужий неопублікований рецепт (NOT_FOUND)'),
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
          400: { $ref: '#/components/responses/BadRequest' },
          404: errorResponse('Рецепта немає або це чужий неопублікований рецепт (NOT_FOUND)'),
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
          400: errorResponse(
            'Файл не надіслано (FILE_REQUIRED), це не JPEG, PNG чи WebP (UNSUPPORTED_FILE_TYPE), файл завеликий (LIMIT_FILE_SIZE), у формі зайві поля, частини чи файли (LIMIT_FIELD_COUNT, LIMIT_PART_COUNT, LIMIT_FILE_COUNT, LIMIT_UNEXPECTED_FILE) або форму не вдалося прочитати (BAD_REQUEST)',
          ),
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Blocked' },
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
          403: { $ref: '#/components/responses/Blocked' },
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
          201: { description: 'Рецепт в обраному, тіло відповіді порожнє' },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Blocked' },
          404: errorResponse('Рецепта немає або він не опублікований (NOT_FOUND)'),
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
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Blocked' },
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
          403: { $ref: '#/components/responses/Blocked' },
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
          403: { $ref: '#/components/responses/Blocked' },
          404: errorResponse(
            'Якогось із рецептів немає або це чужий неопублікований рецепт (NOT_FOUND). У details перелічено кожен такий рецепт: path вказує на його місце в запиті (recipes.<i>.recipeId), тож клієнт може прибрати саме ці рецепти й повторити запит. Список не створюється',
          ),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Blocked' },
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
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Blocked' },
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
          403: { $ref: '#/components/responses/Blocked' },
          404: { $ref: '#/components/responses/NotFound' },
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          403: { $ref: '#/components/responses/Blocked' },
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
          403: { $ref: '#/components/responses/Blocked' },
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
          403: { $ref: '#/components/responses/Blocked' },
        },
      },
    },
    '/admin/recipes': {
      get: {
        tags: ['Адміністрування'],
        summary: 'Рецепти для модерації',
        description:
          'Лише для адміністратора. Спочатку нещодавно змінені. Без параметра status показуються рецепти на модерації (PENDING).',
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            description: 'Показати лише рецепти з таким статусом',
            schema: {
              type: 'string',
              enum: ['PENDING', 'PUBLISHED', 'REJECTED'],
              default: 'PENDING',
            },
          },
          { $ref: '#/components/parameters/Page' },
          { $ref: '#/components/parameters/Limit' },
        ],
        responses: {
          200: {
            description: 'Сторінка рецептів',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AdminRecipePage' } },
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
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/ModerationResult' } },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
          409: errorResponse('Адміністратор змінює власний обліковий запис (CANNOT_MODIFY_SELF)'),
          413: { $ref: '#/components/responses/PayloadTooLarge' },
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
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/AdminStats' } },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
  },
};
