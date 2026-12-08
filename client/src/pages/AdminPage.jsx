import { useSearchParams } from 'react-router';
import AdminIcon from '../components/admin/AdminIcon.jsx';
import AdminStats from '../components/admin/AdminStats.jsx';
import AdminTabs from '../components/admin/AdminTabs.jsx';
import CategoriesTab from '../components/admin/CategoriesTab.jsx';
import IngredientsTab from '../components/admin/IngredientsTab.jsx';
import ModerationTab from '../components/admin/ModerationTab.jsx';
import UsersTab from '../components/admin/UsersTab.jsx';
import { Sparkle, Squiggle } from '../components/decor/Doodles.jsx';
import Sticker from '../components/decor/Sticker.jsx';
import Tape from '../components/decor/Tape.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { getAdminStats } from '../services/admin.js';

// Вкладки сторінки. Panel отримує { stats, onChange } і викликає onChange після кожної
// успішної зміни, щоб оновилася статистика. count(stats) — число в кружечку на вкладці
const TABS = [
  {
    key: 'moderation',
    label: 'Модерація',
    Panel: ModerationTab,
    count: (stats) => stats.recipes.PENDING,
    countText: 'чекають рішення',
  },
  { key: 'users', label: 'Користувачі', Panel: UsersTab },
  { key: 'ingredients', label: 'Інгредієнти', Panel: IngredientsTab },
  { key: 'categories', label: 'Категорії', Panel: CategoriesTab },
];

const loadStats = (signal) => getAdminStats({ signal });

// Адмін-панель: чорна смуга із заголовком (заходить під липку шапку, як на інших сторінках),
// лимонна скатертина, плитки статистики й біла картка з вкладками. Обрана вкладка живе
// в адресі (?tab=users), тож посиланням можна поділитися; невідома або відсутня вкладка —
// «Модерація»
export default function AdminPage() {
  useDocumentTitle('Адмін-панель');
  const [searchParams, setSearchParams] = useSearchParams();
  const stats = useAsync(loadStats);

  const active = TABS.find((tab) => tab.key === searchParams.get('tab')) ?? TABS[0];
  const { Panel } = active;

  // Перемикання вкладок не додає записів в історію: «Назад» веде зі сторінки, а не по вкладках
  function selectTab(key) {
    setSearchParams(
      (params) => {
        params.set('tab', key);
        return params;
      },
      { replace: true },
    );
  }

  const tabs = TABS.map(({ key, label, count, countText }) => ({
    key,
    label,
    count: count && stats.data ? count(stats.data) : undefined,
    countText,
  }));

  return (
    <>
      <section
        aria-labelledby="admin-title"
        className="surface-ink relative isolate -mt-(--header-h) overflow-hidden border-b-3 border-ink pt-(--header-h)"
      >
        <div className="page-container relative grid items-center gap-8 py-[clamp(40px,5.4vw,72px)] lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <Sticker tone="lemon" rotate={-2} className="shadow-pink">
              <AdminIcon name="lock" className="size-[1.05em]" />
              Тільки для адміністраторів
            </Sticker>
            <h1 id="admin-title" className="page-title mt-6">
              Адмін-
              <span className="relative isolate inline-block text-lemon">
                панель
                <Squiggle tone="coral" />
              </span>
            </h1>
            <p className="mt-4 -rotate-1 font-hand text-[clamp(1.5rem,2.2vw,1.95rem)] leading-[1.1] font-bold text-lemon">
              тут вирішується, що потрапить у книгу
            </p>
          </div>

          {/* Прикраса праворуч: «печатка» зі щитом серед іскорок */}
          <div aria-hidden="true" className="relative mr-6 hidden lg:block">
            <span className="grid size-36 -rotate-8 place-items-center rounded-full bg-lime shadow-lg shadow-lemon">
              <AdminIcon name="shield" className="size-20 text-ink" />
            </span>
            <Sparkle tone="lemon" className="absolute -top-6 -left-8 size-10" />
            <Sparkle tone="pink" className="absolute -right-7 bottom-2 size-8" />
          </div>
        </div>
        <Sparkle
          tone="sky"
          className="absolute top-[calc(var(--header-h)+1.5rem)] left-[46%] size-7 max-sm:hidden"
        />
        <Sparkle tone="lemon" className="absolute right-[4%] bottom-6 size-6 lg:hidden" />
      </section>
      <div aria-hidden="true" className="tablecloth-lemon" />

      <div className="page-container py-[clamp(40px,5vw,64px)]">
        <AdminStats stats={stats.data} error={stats.error} onRetry={stats.reload} />

        <div className="relative mt-[clamp(40px,5vw,60px)] rounded-card border-3 border-ink bg-white p-[clamp(14px,2.4vw,32px)] shadow-md">
          <Tape tone="lime" className="-top-4 left-10 -rotate-3" />
          <Tape tone="sky" className="-top-4 right-14 rotate-4 max-sm:hidden" />
          <AdminTabs
            label="Розділи адмін-панелі"
            tabs={tabs}
            activeKey={active.key}
            onSelect={selectTab}
          >
            <Panel key={active.key} stats={stats.data} onChange={stats.reload} />
          </AdminTabs>
        </div>
      </div>
    </>
  );
}
