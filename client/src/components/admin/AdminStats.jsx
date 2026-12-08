import ErrorState from '../ui/ErrorState.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { formatNumber, pluralize } from '../../utils/format.js';
import AdminIcon from './AdminIcon.jsx';

// Плитки в порядку показу: люди, рецепти за статусами, довідники. На планшеті це три ряди
// по три плитки, тобто саме ці групи
const TILES = [
  { key: 'users', label: 'Користувачі', fill: 'bg-sky', icon: 'people', value: (s) => s.users },
  {
    key: 'admins',
    label: 'Адміністратори',
    fill: 'bg-lilac',
    icon: 'shield',
    value: (s) => s.admins,
  },
  {
    key: 'blocked',
    label: 'Заблоковані',
    fill: 'bg-coral',
    icon: 'lock',
    value: (s) => s.blockedUsers,
  },
  {
    key: 'published',
    label: 'Опубліковані рецепти',
    fill: 'bg-lime',
    icon: 'check',
    value: (s) => s.recipes.PUBLISHED,
  },
  {
    key: 'pending',
    label: 'На модерації',
    fill: 'bg-apricot',
    icon: 'clock',
    value: (s) => s.recipes.PENDING,
    urgent: true,
  },
  {
    key: 'rejected',
    label: 'Відхилені',
    fill: 'bg-pink',
    icon: 'close',
    value: (s) => s.recipes.REJECTED,
  },
  { key: 'ratings', label: 'Оцінки', fill: 'bg-lemon', icon: 'star', value: (s) => s.ratings },
  {
    key: 'ingredients',
    label: 'Інгредієнти',
    fill: 'bg-mint',
    icon: 'cart',
    value: (s) => s.ingredients,
  },
  {
    key: 'categories',
    label: 'Категорії',
    fill: 'bg-tangerine',
    icon: 'chef',
    value: (s) => s.categories,
  },
];

// Нерухомий нахил плиток за порядком, не більше 1°
const TILTS = [-1, 1, -0.5, 0.5, -1, 1, -0.5, 1, -1];

// Сітка: дві колонки на телефоні, три на планшеті, п’ять від 1000px. Плитка «На модерації»
// на телефоні займає весь рядок, а від 1000px — дві висоти праворуч, тож ряди завжди рівні.
// Проміжок лишає місце значкам у кутах
const GRID = 'grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5';
const SPAN = 'max-sm:col-span-2 lg:row-span-2';

const TILE =
  'tilt relative flex min-h-[116px] min-w-0 flex-col justify-between gap-2 rounded-tile border-3 border-ink p-4 text-ink';
const NUMBER =
  'font-display text-[clamp(1.8rem,2.6vw,2.4rem)] leading-none font-black tracking-[-0.04em] [overflow-wrap:anywhere]';
// Висока плитка «На модерації» має більше число
const BIG_NUMBER = 'lg:text-[clamp(2.8rem,4.6vw,4.2rem)]';
const PENDING_WORDS = [
  'рецепт чекає рішення',
  'рецепти чекають рішення',
  'рецептів чекають рішення',
];

// Значок у кутку плитки, наче приклеєний поверх неї
const BADGE =
  'absolute -top-2.5 -right-2.5 grid size-9 place-items-center rounded-full border-[2.5px] border-ink';

// Вміст смуги: помилка з повтором, заглушки, поки даних ще немає, або плитки. Під час
// повторного завантаження (після змін у вкладках) лишаються старі числа, доки не прийдуть нові
function StatsContent({ stats, error, onRetry }) {
  if (error) {
    return (
      <ErrorState
        headingLevel={3}
        title="Не вдалося завантажити статистику"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={onRetry}
      />
    );
  }

  if (!stats) {
    return (
      <div className={GRID}>
        <p role="status" className="sr-only">
          Завантаження статистики…
        </p>
        {TILES.map((tile) => (
          <Skeleton
            key={tile.key}
            className={`min-h-[116px] rounded-tile border-3 border-ink/15 ${tile.urgent ? SPAN : ''}`}
          />
        ))}
      </div>
    );
  }

  // Значок лежить у <dt>: у групі списку <dl> дозволені лише <dt> і <dd>
  return (
    <dl className={GRID}>
      {TILES.map((tile, index) => {
        const value = tile.value(stats);
        const alert = tile.urgent && value > 0;
        return (
          <div
            key={tile.key}
            style={{ '--tilt': `${TILTS[index]}deg` }}
            className={`${TILE} ${tile.fill} ${alert ? 'shadow-md' : 'shadow-sm'} ${tile.urgent ? SPAN : ''}`}
          >
            <dt className="text-[0.88rem] leading-tight font-bold max-sm:text-[0.84rem]">
              {tile.label}
              <span
                aria-hidden="true"
                className={`${BADGE} ${alert ? 'bg-ink text-lemon' : 'bg-white text-ink'}`}
              >
                <AdminIcon
                  name={tile.icon}
                  className={`size-5 ${tile.icon === 'star' ? 'fill-lemon' : ''}`}
                />
              </span>
            </dt>
            <dd className="order-first">
              <span className={`block ${NUMBER} ${tile.urgent ? BIG_NUMBER : ''}`}>
                {formatNumber(value, 0)}
              </span>
              {/* Плитка нахилена на −1°, підказка ще на −1°: разом не більше 2° */}
              {alert && (
                <span className="mt-2 block -rotate-1 font-hand text-[1.3rem] leading-[1.05] font-bold">
                  {pluralize(value, PENDING_WORDS)}
                </span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

// Смуга статистики над вкладками: число Unbounded і підпис на кольоровій плитці. Плитка
// «На модерації», коли є рецепти, що чекають рішення, виділена: більша тінь, чорний значок
// і рукописна підказка «3 рецепти чекають рішення».
// Програма зчитування чує пари «підпис — число» (список <dl>); візуально число стоїть зверху
export default function AdminStats({ stats, error, onRetry }) {
  return (
    <section aria-labelledby="admin-stats-title">
      <h2 id="admin-stats-title" className="sr-only">
        Статистика сайту
      </h2>
      <StatsContent stats={stats} error={error} onRetry={onRetry} />
    </section>
  );
}
