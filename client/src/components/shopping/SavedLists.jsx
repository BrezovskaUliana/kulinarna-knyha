import { Link } from 'react-router';
import Tape from '../decor/Tape.jsx';
import Button from '../ui/Button.jsx';
import CoverageBar from '../ui/CoverageBar.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { getShoppingLists } from '../../services/shoppingLists.js';
import { formatDate, pluralize } from '../../utils/format.js';

// Колір картки, скотч іншого кольору й нахил (не більше 1,5°) за місцем у списку:
// те саме місце завжди виглядає однаково, і заглушка бере вигляд звідси ж
const LOOKS = [
  { fill: 'bg-lemon', tape: 'sky', tilt: '-1.5deg' },
  { fill: 'bg-lime', tape: 'pink', tilt: '1.5deg' },
  { fill: 'bg-sky', tape: 'lemon', tilt: '1deg' },
  { fill: 'bg-pink', tape: 'lime', tilt: '-1deg' },
  { fill: 'bg-tangerine', tape: 'sky', tilt: '-1.5deg' },
  { fill: 'bg-lilac', tape: 'lemon', tilt: '1.5deg' },
  { fill: 'bg-mint', tape: 'pink', tilt: '1deg' },
  { fill: 'bg-apricot', tape: 'sky', tilt: '-1deg' },
];
const SHOWN_RECIPES = 3;
const SKELETON_COUNT = 2;

const GRID = 'grid gap-x-6 gap-y-9 sm:grid-cols-2';
const CARD =
  'tilt relative flex h-full flex-col rounded-card border-3 border-ink px-5 pt-8 pb-5 shadow-md';
// Наведення чи фокус з клавіатури вирівнюють і піднімають картку
const CARD_MOTION =
  '[transition:translate_.3s_var(--ease-spring),box-shadow_.2s_ease,rotate_.45s_var(--ease-spring)] hover:-translate-y-[5px] hover:rotate-0 hover:shadow-lg has-focus-visible:-translate-y-[5px] has-focus-visible:rotate-0 has-focus-visible:shadow-lg';

// Стабільна функція для useAsync: компонент списків монтується щоразу, коли їх знову показують,
// тож картки завжди беруть свіжі позначки з сервера
const loadLists = (signal) => getShoppingLists({ signal });

// Картка збереженого списку. Уся картка клікабельна завдяки розтягнутому посиланню в заголовку
function ListCard({ list, index }) {
  const look = LOOKS[index % LOOKS.length];
  const percent = list.itemCount > 0 ? (list.checkedCount / list.itemCount) * 100 : 0;
  const names = list.recipes.slice(0, SHOWN_RECIPES).map((recipe) => recipe.title);
  const more = list.recipes.length - SHOWN_RECIPES;

  return (
    <li
      style={{ '--tilt': look.tilt, animationDelay: `${Math.min(index, 7) * 70}ms` }}
      className={`${CARD} ${CARD_MOTION} animate-card ${look.fill}`}
    >
      <Tape tone={look.tape} className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.82rem] leading-none font-bold">
        <time
          dateTime={list.createdAt}
          className="rounded-full border-[2.5px] border-ink bg-white px-[0.75em] py-[0.42em]"
        >
          {formatDate(list.createdAt)}
        </time>
        <span>
          {list.recipes.length} {pluralize(list.recipes.length, ['рецепт', 'рецепти', 'рецептів'])}
        </span>
      </p>
      <h3 className="mt-3.5 font-display text-[1.2rem] leading-[1.18] font-extrabold tracking-[-0.02em] [overflow-wrap:anywhere]">
        {/* Псевдоелемент after накриває всю картку; рамка фокусу малюється на ньому навколо картки */}
        <Link
          to={`/shopping-list?list=${list.id}`}
          className="outline-hidden after:absolute after:-inset-[3px] after:z-1 after:rounded-card focus-visible:after:outline-3 focus-visible:after:outline-offset-5 focus-visible:after:outline-ink"
        >
          {list.title}
        </Link>
      </h3>
      {names.length > 0 && (
        <p className="mt-2 text-[0.92rem] leading-[1.4] font-semibold">
          {names.join(', ')}
          {more > 0 && (
            <span className="ml-1.5 inline-block rounded-full border-2 border-ink bg-white px-[0.5em] text-[0.8rem] font-bold whitespace-nowrap">
              ще {more}
            </span>
          )}
        </p>
      )}
      <div className="mt-auto pt-5">
        <CoverageBar value={percent} label="Куплено" />
        <p className="mt-2 text-[0.88rem] leading-tight font-bold">
          {list.checkedCount} з {list.itemCount} куплено
        </p>
      </div>
    </li>
  );
}

// Заглушка картки: ті самі рамка, колір і нахил, а замість тексту — блоки зі смужками
function ListCardSkeleton({ index }) {
  const look = LOOKS[index % LOOKS.length];

  return (
    <li aria-hidden="true" style={{ '--tilt': look.tilt }} className={`${CARD} ${look.fill}`}>
      <Skeleton className="h-[26px] w-36 rounded-full border-[2.5px] border-ink" />
      <Skeleton className="mt-3.5 h-6 w-4/5 rounded-full" />
      <Skeleton className="mt-2.5 h-4 w-3/5 rounded-full" />
      <div className="mt-auto pt-5">
        <Skeleton className="h-[22px] w-full rounded-full border-3 border-ink" />
        <Skeleton className="mt-2 h-4 w-1/3 rounded-full" />
      </div>
    </li>
  );
}

function CardsSkeleton() {
  return (
    <>
      <p role="status" className="sr-only">
        Завантажуємо списки…
      </p>
      <ul aria-hidden="true" className={GRID}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <ListCardSkeleton key={index} index={index} />
        ))}
      </ul>
    </>
  );
}

// Списки користувача, найновіші першими (так їх віддає сервер)
function UserLists() {
  const { data: lists, loading, error, reload } = useAsync(loadLists);

  if (error) {
    return (
      <ErrorState
        headingLevel={3}
        title="Не вдалося завантажити списки"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={reload}
      />
    );
  }
  if (loading) return <CardsSkeleton />;
  if (lists.length === 0) {
    return (
      <EmptyState
        headingLevel={3}
        icon="check"
        tone="lime"
        title="Ще немає списків"
        text="Тут з’являться списки, які ти сформуєш. Їх можна відмічати просто в магазині."
        note="сформуй перший із чернетки"
      />
    );
  }

  return (
    <ul className={GRID}>
      {lists.map((list, index) => (
        <ListCard key={list.id} list={list} index={index} />
      ))}
    </ul>
  );
}

// Права колонка «Мої списки». Списки завантажуються лише для того, хто увійшов, і лише коли
// стало відомо, хто на сайті; гість бачить запрошення увійти
export default function SavedLists({ user, authLoading, loginUrl }) {
  if (authLoading) return <CardsSkeleton />;
  if (!user) {
    return (
      <EmptyState
        headingLevel={3}
        icon="user"
        tone="sky"
        title="Збережені списки з’являться після входу"
        text="Увійди — і чернетка стане списком, який можна відмічати з телефона просто біля полиці."
        action={
          <Button to={loginUrl} variant="primary" iconAfter="arrow">
            Увійти
          </Button>
        }
      />
    );
  }
  // Інший користувач — інший екземпляр: чужі списки не з’являться навіть на мить
  return <UserLists key={user.id} />;
}
