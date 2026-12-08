import { useCallback, useEffect } from 'react';
import { useParams } from 'react-router';
import RecipeForm from '../components/forms/RecipeForm.jsx';
import RecipeFormHero from '../components/forms/RecipeFormHero.jsx';
import Button from '../components/ui/Button.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../hooks/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getCategories } from '../services/categories.js';
import { getRecipe } from '../services/recipes.js';

const CARD = 'rounded-card border-3 border-ink shadow-md';

// Файл, кинутий повз зону фото, браузер відкрив би замість сторінки, і заповнена форма пропала б.
// Зона фото приймає файл сама й скасовує дію браузера ще до цього обробника, тож тут лишаються
// лише файли деінде на сторінці: їх не приймаємо. Перетягування тексту в поля не чіпаємо
function refuseStrayFile(event) {
  if (event.defaultPrevented || !event.dataTransfer?.types.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'none';
}

// Заглушка форми, поки вантажаться категорії (і рецепт): ті самі картки зі смужками, що біжать
function FormSkeleton() {
  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_360px]">
      <p role="status" className="sr-only">
        Завантажуємо форму…
      </p>
      <div className="flex flex-col gap-10">
        <Skeleton className={`h-[560px] ${CARD}`} />
        <Skeleton className={`h-[320px] ${CARD}`} />
      </div>
      <div className="flex flex-col gap-10 max-xl:hidden">
        <Skeleton className={`h-[340px] ${CARD}`} />
        <Skeleton className={`h-[280px] ${CARD}`} />
      </div>
    </div>
  );
}

// Сторінка «Новий рецепт» (/recipes/new) і «Редагування рецепта» (/recipes/:slug/edit) для
// тих, хто увійшов. Категорії й рецепт вантажаться разом; чужий рецепт форма не відкриває
export default function RecipeFormPage() {
  const { slug } = useParams();
  const editing = slug !== undefined;
  useDocumentTitle(editing ? 'Редагування рецепта' : 'Новий рецепт');
  const { user } = useAuth();

  useEffect(() => {
    window.addEventListener('dragover', refuseStrayFile);
    window.addEventListener('drop', refuseStrayFile);
    return () => {
      window.removeEventListener('dragover', refuseStrayFile);
      window.removeEventListener('drop', refuseStrayFile);
    };
  }, []);

  const load = useCallback(
    (signal) => Promise.all([getCategories({ signal }), slug ? getRecipe(slug, { signal }) : null]),
    [slug],
  );
  const { data, loading, error, reload } = useAsync(load);
  const [categories, recipe] = loading || error ? [] : data;
  const backTo = editing ? `/recipes/${slug}` : '/recipes';

  let content;
  if (loading) {
    content = <FormSkeleton />;
  } else if (error?.status === 404) {
    content = (
      <ErrorState
        title="Рецепт не знайдено"
        message="Можливо, його видалили або посилання змінилося."
        action={
          <Button variant="primary" iconAfter="arrow" to="/recipes">
            До каталогу
          </Button>
        }
      />
    );
  } else if (error) {
    content = <ErrorState onRetry={reload} />;
  } else if (recipe && !recipe.canEdit) {
    content = (
      <ErrorState
        title="Цей рецепт редагувати не можна"
        message="Змінювати рецепт може лише його автор або адміністратор."
        action={
          <Button variant="primary" iconAfter="arrow" to={backTo}>
            До рецепта
          </Button>
        }
      />
    );
  } else {
    content = (
      <RecipeForm
        key={recipe?.id ?? 'new'}
        recipe={recipe}
        categories={categories}
        isAdmin={user?.role === 'ADMIN'}
        backTo={backTo}
      />
    );
  }

  return (
    <>
      <RecipeFormHero
        editing={editing}
        recipe={recipe?.canEdit ? recipe : null}
        backTo={backTo}
        backLabel={editing ? 'До рецепта' : 'До каталогу'}
      />
      <div className="page-container py-[clamp(40px,5.4vw,80px)]">{content}</div>
    </>
  );
}
