import { startTransition, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import DraftPanel from '../components/shopping/DraftPanel.jsx';
import SavedLists from '../components/shopping/SavedLists.jsx';
import ShoppingHero from '../components/shopping/ShoppingHero.jsx';
import ShoppingListSheet, {
  ListNotFound,
  ShoppingListSheetSkeleton,
} from '../components/shopping/ShoppingListSheet.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import SectionHeader from '../components/ui/SectionHeader.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useShoppingDraft } from '../hooks/useShoppingDraft.js';
import { createShoppingList } from '../services/shoppingLists.js';

const PAGE_PATH = '/shopping-list';
// id списку в адресі — додатне ціле без нулів попереду, так само його перевіряє сервер
const LIST_ID = /^[1-9]\d*$/;
// Рецепт, якого сервер не знайшов, у details помилки: місце рецепта в надісланому масиві
const MISSING_RECIPE_PATH = /^recipes\.(\d+)\.recipeId$/;

// id рецептів, яких уже немає або які зняли з публікації (404 з details від POST /shopping-lists).
// Позицію з path шукаємо в тому масиві, що пішов на сервер, а не в чернетці: поки запит ішов,
// чернетку могли змінити. Інша помилка дає порожній масив
function missingRecipeIds(error, sent) {
  if (error.code !== 'NOT_FOUND' || !Array.isArray(error.details)) return [];
  return error.details.flatMap(({ path }) => {
    const match = MISSING_RECIPE_PATH.exec(path ?? '');
    const recipe = match ? sent[Number(match[1])] : undefined;
    return recipe ? [recipe.recipeId] : [];
  });
}

// Сторінка «Список покупок». Без ?list — чернетка й збережені списки у дві колонки, з ?list=<id> —
// відкритий список на весь рядок (адреса переживає перезавантаження й працює кнопка «Назад»).
// Сторінка відкрита й гостям: чернетка живе в браузері, а збереження, позначки й PDF — після входу
export default function ShoppingListPage() {
  useDocumentTitle('Список покупок');
  const { user, loading: authLoading } = useAuth();
  const { items, clear } = useShoppingDraft();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const listParam = searchParams.get('list');
  const [creating, setCreating] = useState(false);
  // Рецепти чернетки, яких сервер не знайшов під час останньої спроби створити список
  const [unavailableIds, setUnavailableIds] = useState([]);
  // Відповідь POST: щойно створений список відкривається з неї, без повторного запиту
  const [created, setCreated] = useState(null);

  // Відповідь POST годиться лише, поки відкритий саме цей список: коли користувач пішов з нього,
  // наступне відкриття бере з сервера свіжі позначки. Скидаємо під час рендера, як радить
  // документація React для стану, що залежить від інших даних (без зайвого ефекту)
  if (created !== null && String(created.id) !== listParam) setCreated(null);

  // Після входу користувач повернеться саме сюди, разом з відкритим списком
  const loginUrl = `/login?next=${encodeURIComponent(pathname + search)}`;

  async function handleCreate(title) {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(PAGE_PATH)}`);
      return;
    }
    setCreating(true);
    const recipes = items.map(({ recipeId, servings }) => ({ recipeId, servings }));
    try {
      // Порожня назва не надсилається: сервер дасть назву з датою
      const list = await createShoppingList({ title: title || undefined, recipes });
      toast.success(`Список «${list.title}» готовий`);
      // Чернетка зникає, а новий список відкривається за одне оновлення екрана: адресу роутер
      // змінює в переході (startTransition), тож і решту змін робимо в тому самому переході
      startTransition(() => {
        clear();
        setCreating(false);
        setUnavailableIds([]);
        setCreated(list);
        setSearchParams({ list: String(list.id) });
      });
    } catch (error) {
      // Чернетка лишається: можна виправити й спробувати ще раз. Рецепти, яких уже немає
      // (база демо оновлюється, а чернетка в браузері лишається), чернетка позначає сама
      // й пропонує прибрати; про інші помилки повідомляє тост
      const missing = missingRecipeIds(error, recipes);
      if (missing.length > 0) {
        setUnavailableIds(missing);
      } else {
        toast.error(error.message);
      }
      setCreating(false);
    }
  }

  function handleDeleted() {
    toast.success('Список видалено');
    // replace: кнопка «Назад» не поверне на адресу видаленого списку
    navigate(PAGE_PATH, { replace: true });
  }

  let content;
  if (listParam === null) {
    content = (
      <div className="grid items-start gap-x-10 gap-y-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] max-sm:gap-y-16">
        <section aria-labelledby="draft-title">
          <SectionHeader
            number={1}
            numberTone="pink"
            highlight="Чернетка"
            note="порції можна змінити"
            id="draft-title"
          />
          <DraftPanel
            guest={!authLoading && !user}
            authLoading={authLoading}
            creating={creating}
            unavailableIds={unavailableIds}
            onCreate={handleCreate}
          />
        </section>
        <section aria-labelledby="lists-title">
          <SectionHeader
            number={2}
            numberTone="lime"
            highlight="Мої списки"
            squiggleTone="sky"
            note="тицяй, щоб відкрити"
            id="lists-title"
          />
          <SavedLists user={user} authLoading={authLoading} loginUrl={loginUrl} />
        </section>
      </div>
    );
  } else {
    let sheet;
    if (authLoading) {
      sheet = <ShoppingListSheetSkeleton />;
    } else if (!user) {
      sheet = (
        <EmptyState
          icon="user"
          tone="sky"
          title="Увійди, щоб відкрити список"
          text="Списки покупок зберігаються в акаунті: після входу цей список відкриється тут."
          action={
            <Button to={loginUrl} variant="primary" iconAfter="arrow">
              Увійти
            </Button>
          }
        />
      );
    } else if (!LIST_ID.test(listParam)) {
      sheet = <ListNotFound />;
    } else {
      sheet = (
        <ShoppingListSheet
          key={listParam}
          listId={Number(listParam)}
          initialList={created}
          onDeleted={handleDeleted}
        />
      );
    }
    content = (
      <>
        <Button to={PAGE_PATH} variant="ghost" className="print:hidden">
          <span aria-hidden="true">←</span> Усі списки
        </Button>
        <div className="mt-8 print:mt-0">{sheet}</div>
      </>
    );
  }

  return (
    <>
      <ShoppingHero draftCount={items.length} />
      <div className="page-container py-[clamp(48px,6.4vw,96px)] print:py-0">{content}</div>
    </>
  );
}
