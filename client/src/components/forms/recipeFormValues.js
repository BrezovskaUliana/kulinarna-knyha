// Значення форми рецепта. Поля форми тримають те, що в них набрано (рядки), а перед перевіркою
// спільною схемою recipeInputSchema функція toRecipeInput перетворює їх на типи схеми

export const MAX_INGREDIENTS = 50;
export const MAX_STEPS = 30;

// Одиниця нового рядка інгредієнта
export const DEFAULT_UNIT = 'g';

// Одиниця, яку форма ставить сама, коли обрано продукт: як його зазвичай вимірюють
export const UNIT_BY_KIND = { MASS: 'g', VOLUME: 'ml', PIECE: 'pcs' };

// name і group лише показують обраний продукт у полі пошуку; unitChosen — людина сама змінила
// одиницю, і продукт її вже не підбирає. Схема ці поля відкидає
export function emptyIngredient() {
  return {
    ingredientId: null,
    name: '',
    group: '',
    quantity: '',
    unit: DEFAULT_UNIT,
    note: '',
    unitChosen: false,
  };
}

export function emptyStep() {
  return { text: '' };
}

// Новий рецепт: 4 порції, один порожній інгредієнт і один порожній крок
export function emptyRecipeValues() {
  return {
    title: '',
    description: '',
    servings: 4,
    prepMinutes: '',
    cookMinutes: '',
    difficulty: '',
    categoryId: '',
    imageUrl: null,
    ingredients: [emptyIngredient()],
    steps: [emptyStep()],
  };
}

const byPosition = (a, b) => a.position - b.position;

// Рецепт з GET /recipes/:slug → значення форми; інгредієнти й кроки — у порядку position
export function recipeToValues(recipe) {
  return {
    title: recipe.title,
    description: recipe.description ?? '',
    servings: recipe.servings,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    difficulty: recipe.difficulty,
    categoryId: recipe.category.id,
    imageUrl: recipe.imageUrl ?? null,
    ingredients: recipe.ingredients.toSorted(byPosition).map((line) => ({
      ingredientId: line.ingredientId,
      name: line.name,
      group: line.group,
      quantity: line.quantity ?? '',
      unit: line.unit,
      note: line.note ?? '',
      unitChosen: false,
    })),
    steps: recipe.steps.toSorted(byPosition).map((step) => ({ text: step.text })),
  };
}

const isBlank = (value) => value === null || value === undefined || String(value).trim() === '';

// Незаповнене поле стає undefined: тоді схема каже «Заповніть поле», «Оберіть категорію» чи
// «Вкажіть кількість», а не «Не менше 3 символів». Число з поля вводу приходить рядком
const textOrUndefined = (value) => (isBlank(value) ? undefined : value);
const numberOrUndefined = (value) => (isBlank(value) ? undefined : Number(value));

// Значення форми → дані для recipeInputSchema. Шлях кожного поля не змінюється
// (ingredients.0.quantity лишається на місці), тож помилки схеми й сервера лягають на ті самі поля
export function toRecipeInput(values) {
  return {
    ...values,
    title: textOrUndefined(values.title),
    prepMinutes: numberOrUndefined(values.prepMinutes),
    cookMinutes: numberOrUndefined(values.cookMinutes),
    difficulty: textOrUndefined(values.difficulty),
    categoryId: numberOrUndefined(values.categoryId),
    ingredients: values.ingredients.map((line) => ({
      ...line,
      quantity: numberOrUndefined(line.quantity),
    })),
    steps: values.steps.map((step) => ({ text: textOrUndefined(step.text) })),
  };
}
