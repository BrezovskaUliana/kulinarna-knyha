import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { calcNutrition, scaleIngredients } from '@cookbook/shared';
import Tape from '../components/decor/Tape.jsx';
import IngredientList from '../components/recipe-page/IngredientList.jsx';
import ModerationBanner from '../components/recipe-page/ModerationBanner.jsx';
import NutritionPanel from '../components/recipe-page/NutritionPanel.jsx';
import OwnerTools from '../components/recipe-page/OwnerTools.jsx';
import RecipeActions from '../components/recipe-page/RecipeActions.jsx';
import RecipeHeading from '../components/recipe-page/RecipeHeading.jsx';
import RecipePhoto from '../components/recipe-page/RecipePhoto.jsx';
import RecipeRatings from '../components/recipe-page/RecipeRatings.jsx';
import RecipeSkeleton from '../components/recipe-page/RecipeSkeleton.jsx';
import RecipeSteps from '../components/recipe-page/RecipeSteps.jsx';
import {
  INGREDIENTS_AREA,
  MAIN_COLUMN,
  MEDIA_COLUMN,
  PAPER_CARD,
} from '../components/recipe-page/recipeLayout.js';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getRecipe } from '../services/recipes.js';

// Завантажений рецепт. Порції живуть тут: scaleIngredients перераховує інгредієнти, calcNutrition —
// цінність, тож плитки, «разом на N порцій» і шкала енергії змінюються разом із кількостями.
// Сторінка ставить key за адресою рецепта, тож на іншому рецепті порції й позначки починаються заново
function RecipeView({ recipe, onRecipeChange }) {
  const [servings, setServings] = useState(recipe.servings);
  // Кількості «спалахують» лише після того, як користувач сам змінив порції
  const [servingsChanged, setServingsChanged] = useState(false);

  const lines = useMemo(
    () => scaleIngredients(recipe.ingredients, recipe.servings, servings),
    [recipe.ingredients, recipe.servings, servings],
  );
  const nutrition = useMemo(() => calcNutrition(lines, servings), [lines, servings]);

  function handleServingsChange(next) {
    setServings(next);
    setServingsChanged(true);
  }

  return (
    <>
      {recipe.canEdit && recipe.status !== 'PUBLISHED' && <ModerationBanner recipe={recipe} />}

      <article aria-labelledby="recipe-title" className={PAPER_CARD}>
        <Tape
          tone="lemon"
          className="-top-[17px] left-[9%] h-9 w-[140px] -rotate-5 max-sm:h-[26px] max-sm:w-[100px]"
        />
        <Tape
          tone="sky"
          className="-top-[15px] right-[12%] h-[34px] w-[120px] rotate-6 max-sm:h-[26px] max-sm:w-[90px]"
        />

        <div className={MAIN_COLUMN}>
          <RecipeHeading recipe={recipe} />
          <div className={INGREDIENTS_AREA}>
            <IngredientList
              lines={lines}
              servings={servings}
              baseServings={recipe.servings}
              onServingsChange={handleServingsChange}
              flash={servingsChanged}
            />
            <RecipeActions recipe={recipe} servings={servings} />
            {recipe.canEdit && <OwnerTools recipe={recipe} />}
          </div>
        </div>

        <div className={MEDIA_COLUMN}>
          <RecipePhoto recipe={recipe} />
          <NutritionPanel nutrition={nutrition} servings={servings} />
        </div>

        <RecipeSteps steps={recipe.steps} />
      </article>

      <RecipeRatings recipe={recipe} onRecipeChange={onRecipeChange} />
    </>
  );
}

// Сторінка рецепта /recipes/:slug: рожевий розділ у клітинку заходить під липку шапку, на ньому картка
// й відгуки. Знизу розділ доходить до підвалу: від’ємний відступ гасить його верхній відступ (64 px, від
// 768 px — 96 px). Поки рецепт вантажиться — заглушка; 404 — «Рецепт не знайдено»; інша помилка — повтор
export default function RecipePage() {
  const { slug } = useParams();
  const loadRecipe = useCallback((signal) => getRecipe(slug, { signal }), [slug]);
  const { data, loading, error, reload, setData } = useAsync(loadRecipe);
  // Поки вантажиться інший рецепт або після помилки useAsync ще тримає попередні дані
  const recipe = loading || error ? null : data;
  useDocumentTitle(recipe?.title ?? 'Рецепт');

  // Оновлення відкритого рецепта (нова оцінка, повторне завантаження). Відповідь, що прийшла
  // вже після переходу на інший рецепт, нічого не змінює
  const updateRecipe = useCallback(
    (patch) =>
      setData((current) => (current?.id === patch.id ? { ...current, ...patch } : current)),
    [setData],
  );

  let content;
  if (loading) {
    content = <RecipeSkeleton />;
  } else if (error?.status === 404) {
    content = (
      <EmptyState
        headingLevel={1}
        tone="pink"
        title="Рецепт не знайдено"
        text="Можливо, його видалили або в адресі закралася помилка."
        note="у каталозі ще багато смачного"
        action={
          <Button to="/recipes" variant="primary" iconAfter="arrow">
            До каталогу
          </Button>
        }
      />
    );
  } else if (error) {
    content = (
      <ErrorState headingLevel={1} title="Не вдалося завантажити рецепт" onRetry={reload} />
    );
  } else {
    content = <RecipeView key={slug} recipe={recipe} onRecipeChange={updateRecipe} />;
  }

  return (
    <div className="relative isolate -mt-(--header-h) -mb-16 overflow-x-clip border-b-3 border-ink bg-grid-pink pt-(--header-h) md:-mb-24 print:my-0 print:border-0 print:pt-0">
      <div className="page-container pt-[clamp(36px,4vw,56px)] pb-[clamp(64px,8.4vw,120px)] print:py-0">
        {content}
      </div>
    </div>
  );
}
