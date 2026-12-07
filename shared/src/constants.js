// Назва застосунку, спільна для клієнта і сервера
export const APP_NAME = 'Електронна кулінарна книга';

// Ролі користувачів (збігаються з enum Role у Prisma)
export const ROLES = { USER: 'USER', ADMIN: 'ADMIN' };

// Підписи ролей для інтерфейсу
export const ROLE_LABELS = { USER: 'Користувач', ADMIN: 'Адміністратор' };

// Статуси рецепта (збігаються з enum RecipeStatus у Prisma)
export const RECIPE_STATUS = { PENDING: 'PENDING', PUBLISHED: 'PUBLISHED', REJECTED: 'REJECTED' };

// Підписи статусів рецепта
export const RECIPE_STATUS_LABELS = {
  PENDING: 'На модерації',
  PUBLISHED: 'Опубліковано',
  REJECTED: 'Відхилено',
};

// Складність рецепта (збігається з enum Difficulty у Prisma)
export const DIFFICULTY = { EASY: 'EASY', MEDIUM: 'MEDIUM', HARD: 'HARD' };

// Підписи складності
export const DIFFICULTY_LABELS = { EASY: 'Легко', MEDIUM: 'Середньо', HARD: 'Складно' };

// Як зазвичай вимірюють інгредієнт (збігається з enum UnitKind у Prisma)
export const UNIT_KINDS = { MASS: 'MASS', VOLUME: 'VOLUME', PIECE: 'PIECE' };

// Підписи способів вимірювання
export const UNIT_KIND_LABELS = { MASS: 'маса', VOLUME: 'об’єм', PIECE: 'штуки' };

// Одиниці виміру: toBase — скільки базових одиниць (г, мл, шт.) в одній одиниці, null для «за смаком»
export const UNITS = {
  g: { label: 'г', kind: 'mass', toBase: 1 },
  kg: { label: 'кг', kind: 'mass', toBase: 1000 },
  ml: { label: 'мл', kind: 'volume', toBase: 1 },
  l: { label: 'л', kind: 'volume', toBase: 1000 },
  tsp: { label: 'ч. л.', kind: 'volume', toBase: 5 },
  tbsp: { label: 'ст. л.', kind: 'volume', toBase: 15 },
  cup: { label: 'скл.', kind: 'volume', toBase: 250 },
  pcs: { label: 'шт.', kind: 'piece', toBase: 1 },
  pinch: { label: 'дрібка', kind: 'mass', toBase: 0.5 },
  to_taste: { label: 'за смаком', kind: 'none', toBase: null },
};

// Коди одиниць виміру в тому ж порядку
export const UNIT_CODES = Object.keys(UNITS);

// Групи продуктів у порядку показу
export const PRODUCT_GROUPS = [
  { code: 'vegetables', label: 'овочі' },
  { code: 'fruits', label: 'фрукти та ягоди' },
  { code: 'meat', label: 'м’ясо' },
  { code: 'fish', label: 'риба та морепродукти' },
  { code: 'dairy_eggs', label: 'молочні продукти та яйця' },
  { code: 'grains_flour', label: 'крупи та борошно' },
  { code: 'pasta', label: 'макаронні вироби' },
  { code: 'bread', label: 'хліб' },
  { code: 'grocery', label: 'бакалія' },
  { code: 'oils_fats', label: 'олії та жири' },
  { code: 'spices', label: 'спеції та приправи' },
  { code: 'sauces', label: 'соуси' },
  { code: 'nuts_seeds', label: 'горіхи та насіння' },
  { code: 'drinks', label: 'напої' },
  { code: 'other', label: 'інше' },
];

// Коди груп продуктів
export const PRODUCT_GROUP_CODES = PRODUCT_GROUPS.map((group) => group.code);

// Підписи груп продуктів за кодом
export const PRODUCT_GROUP_LABELS = Object.fromEntries(
  PRODUCT_GROUPS.map((group) => [group.code, group.label]),
);

// Варіанти сортування каталогу
export const SORT_OPTIONS = [
  { code: 'relevance', label: 'За релевантністю' },
  { code: 'rating', label: 'За рейтингом' },
  { code: 'time', label: 'За часом приготування' },
  { code: 'kcal', label: 'За калорійністю' },
  { code: 'newest', label: 'Спершу нові' },
];

// Коди варіантів сортування
export const SORT_CODES = SORT_OPTIONS.map((option) => option.code);

// Продукти, які є на кожній кухні («що приготувати» їх ігнорує)
export const ALWAYS_AVAILABLE = ['вода', 'сіль', 'перець чорний мелений'];

// Розмір сторінки за замовчуванням
export const DEFAULT_PAGE_SIZE = 12;

// Найбільший дозволений розмір сторінки
export const MAX_PAGE_SIZE = 48;

// Вага слова запиту, знайденого в назві, інгредієнті та описі
export const RELEVANCE_WEIGHTS = { title: 3, ingredient: 2, description: 1 };

// Кількість «умовних» голосів m у байєсівському рейтингу
export const RATING_PRIOR_VOTES = 3;

// Мінімальна частка продуктів користувача для «що приготувати» за замовчуванням
export const DEFAULT_MIN_COVERAGE = 0.5;

// Густина води, г/мл (для напоїв без власної густини)
export const WATER_DENSITY = 1;
