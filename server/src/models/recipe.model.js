// Перетворення рядків рецептів з бази (Prisma) у формати відповідей API
// і правила доступу до рецепта
import { calcNutrition, toGrams } from '@cookbook/shared';

// Що завантажувати разом із рецептом для картки у списку (RecipeSummary)
export const recipeSummaryInclude = {
  category: { select: { id: true, name: true, slug: true } },
  author: { select: { id: true, name: true } },
  ingredients: { orderBy: { position: 'asc' }, include: { ingredient: true } },
};

// Для сторінки рецепта потрібні ще й кроки приготування
export const recipeDetailInclude = {
  ...recipeSummaryInclude,
  steps: { orderBy: { position: 'asc' } },
};

// Рядки інгредієнтів у форматі спільних розрахунків (RecipeLine з @cookbook/shared)
export function toRecipeLines(row) {
  return row.ingredients.map((line) => ({
    ingredientId: line.ingredientId,
    name: line.ingredient.name,
    group: line.ingredient.group,
    unit: line.unit,
    quantity: line.quantity,
    unitKind: line.ingredient.unitKind,
    kcal: line.ingredient.kcal,
    protein: line.ingredient.protein,
    fat: line.ingredient.fat,
    carbs: line.ingredient.carbs,
    densityGPerMl: line.ingredient.densityGPerMl,
    gramsPerPiece: line.ingredient.gramsPerPiece,
  }));
}

// Калорійність порції — сума за рядками, які вдалося перевести в грами. Рядок без маси
// (наприклад, лавровий лист у штуках: листок важить менше грама) у суму не входить,
// і сторінка рецепта називає його в nutrition.unknown. Інакше один такий рядок забирав би
// калорійність у всього рецепта. null — лише коли не вдалося перевести жоден рядок.
function kcalPerServing(row) {
  const lines = toRecipeLines(row);
  const { perServing, unknown } = calcNutrition(lines, row.servings);
  const counted = lines.some((line) => toGrams(line.quantity, line.unit, line) !== null);
  return unknown.length > 0 && !counted ? null : perServing.kcal;
}

// Фото з початкових даних (/uploads/seed/<slug>.jpg) має зменшену копію для карток, яку
// prisma/seed.js кладе в /uploads/seed/thumbs/<slug>.webp. Фото, завантажені користувачами,
// сервер не зменшує: для них null, і картка показує саме фото
const SEED_PHOTO_URL = /^\/uploads\/seed\/([a-z0-9]+(?:-[a-z0-9]+)*)\.jpg$/;

export function thumbUrlOf(imageUrl) {
  const match = SEED_PHOTO_URL.exec(imageUrl ?? '');
  return match ? `/uploads/seed/thumbs/${match[1]}.webp` : null;
}

// Картка рецепта у списках (RecipeSummary). Категорію й автора копіюємо поле за полем,
// щоб у відповідь не потрапило нічого зайвого, навіть якщо їх завантажено повністю.
export function toRecipeSummary(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    imageUrl: row.imageUrl,
    thumbUrl: thumbUrlOf(row.imageUrl),
    imageCredit: row.imageCredit,
    category: { id: row.category.id, name: row.category.name, slug: row.category.slug },
    difficulty: row.difficulty,
    prepMinutes: row.prepMinutes,
    cookMinutes: row.cookMinutes,
    totalMinutes: row.prepMinutes + row.cookMinutes,
    servings: row.servings,
    kcalPerServing: kcalPerServing(row),
    ratingAvg: row.ratingAvg,
    ratingCount: row.ratingCount,
    status: row.status,
    author: { id: row.author.id, name: row.author.name },
    createdAt: row.createdAt,
  };
}

// Сторінка рецепта (RecipeDetail): картка, інгредієнти з довідковими значеннями, кроки,
// харчова цінність і позначки поточного користувача
export function toRecipeDetail(row, { user, isFavorite, myRating }) {
  const { total, perServing, unknown } = calcNutrition(toRecipeLines(row), row.servings);
  const canEdit = canEditRecipe(row, user);
  const detail = {
    ...toRecipeSummary(row),
    ingredients: row.ingredients.map((line) => ({
      id: line.id,
      ingredientId: line.ingredientId,
      name: line.ingredient.name,
      group: line.ingredient.group,
      unit: line.unit,
      quantity: line.quantity,
      note: line.note,
      position: line.position,
      unitKind: line.ingredient.unitKind,
      kcal: line.ingredient.kcal,
      protein: line.ingredient.protein,
      fat: line.ingredient.fat,
      carbs: line.ingredient.carbs,
      densityGPerMl: line.ingredient.densityGPerMl,
      gramsPerPiece: line.ingredient.gramsPerPiece,
    })),
    steps: row.steps.map((step) => ({ position: step.position, text: step.text })),
    // Назви продуктів, яких немає в сумі: клієнт пише під таблицею «не враховано: …»
    nutrition: { total, perServing, unknown: unknown.map((item) => item.name) },
    isFavorite,
    myRating,
    canEdit,
  };
  // Причину відхилення бачать лише автор і адміністратор
  if (canEdit) {
    detail.rejectReason = row.rejectReason;
  }
  return detail;
}

// Рецепт у форматі спільного пошуку (SearchRecipe). Одиниця в рядках інгредієнтів
// потрібна «що приготувати»: рядки «за смаком» там не рахуються.
export function toSearchItem(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    categorySlug: row.category.slug,
    difficulty: row.difficulty,
    prepMinutes: row.prepMinutes,
    cookMinutes: row.cookMinutes,
    ratingAvg: row.ratingAvg,
    ratingCount: row.ratingCount,
    createdAt: row.createdAt,
    kcalPerServing: kcalPerServing(row),
    ingredients: row.ingredients.map((line) => ({
      ingredientId: line.ingredientId,
      name: line.ingredient.name,
      unit: line.unit,
    })),
  };
}

// Змінювати рецепт можуть його автор і адміністратор (з рецепта потрібен лише authorId)
export function canEditRecipe(recipe, user) {
  if (!user) {
    return false;
  }
  return user.id === recipe.authorId || user.role === 'ADMIN';
}

// Опублікований рецепт бачать усі, неопублікований — лише ті, хто може його змінювати
export function canViewRecipe(recipe, user) {
  return recipe.status === 'PUBLISHED' || canEditRecipe(recipe, user);
}
