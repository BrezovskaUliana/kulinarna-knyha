// Перетворення рядків рецептів з бази (Prisma) у формати відповідей API
// і правила доступу до рецепта
import { calcNutrition } from '@cookbook/shared';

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

// Калорійність порції. Якщо хоч один інгредієнт не вдалося перевести в грами, то null:
// неповна сума занижує калорійність, і рецепт хибно пройшов би фільтр «до N ккал».
function kcalPerServing(row) {
  const { perServing, unknown } = calcNutrition(toRecipeLines(row), row.servings);
  return unknown.length > 0 ? null : perServing.kcal;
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
  const { total, perServing } = calcNutrition(toRecipeLines(row), row.servings);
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
    nutrition: { total, perServing },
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

// Id з параметра адреси: додатне ціле число з цифр, інакше null (контролер відповідає 404).
// Безпечне ціле потрібне, бо завелике число Prisma не прийме і запит завершився б помилкою 500.
export function parseId(value) {
  if (!/^\d+$/.test(value)) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) && id >= 1 ? id : null;
}
