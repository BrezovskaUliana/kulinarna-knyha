import { useId } from 'react';
import { Sparkle } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import Chip from '../ui/Chip.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { formatKcal, formatMinutes, pluralize } from '../../utils/format.js';
import IngredientPicker from './IngredientPicker.jsx';
import RangeField from './RangeField.jsx';
import {
  ACTIVE_FORMS,
  DIFFICULTY_OPTIONS,
  KCAL_MAX,
  KCAL_STEP,
  RATING_OPTIONS,
  TIME_STOPS,
  kcalLabel,
  timeLabel,
} from './filters.js';

// Остання позиція повзунка часу — «будь-який»
const TIME_ANY = TIME_STOPS.length;
const BAR_HEIGHTS = ['h-2', 'h-[11px]', 'h-3.5'];
// Скільки заглушок показати, поки вантажаться категорії
const CATEGORY_SKELETONS = ['w-16', 'w-28', 'w-32', 'w-24', 'w-36', 'w-20'];
// Підписи на краях повзунків
const SCALE = 'mt-0.5 flex justify-between text-xs font-bold text-ink-soft';

// Позиція повзунка для значення з адреси: перша зупинка, не менша за нього. Якщо в адресі
// щось більше за 4 години, кружечок стає на останню зупинку, а підпис показує точне значення
function timePosition(maxTime) {
  if (maxTime === undefined) return TIME_ANY;
  const index = TIME_STOPS.findIndex((stop) => stop >= maxTime);
  return index === -1 ? TIME_STOPS.length - 1 : index;
}

// Заголовок панелі: «Фільтри» і наліпка з кількістю увімкнених фільтрів. Якщо поруч вона
// не вміщається (шторка на екрані 320 px, вузька картка з «12 активних»), стає другим рядком.
// ref і tabIndex={-1} — щоб шторка могла поставити фокус на заголовок
export function FiltersTitle({ id, count, ref, tabIndex }) {
  return (
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <h2
        ref={ref}
        id={id}
        tabIndex={tabIndex}
        className="text-[1.45rem] leading-none tracking-[-0.03em]"
      >
        Фільтри
      </h2>
      {count > 0 && (
        <p
          key={count}
          style={{ '--tilt': '2deg' }}
          className="tilt inline-flex animate-pop items-baseline gap-[0.3em] rounded-full border-[2.5px] border-ink bg-lime px-[0.8em] py-[0.42em] text-[0.85rem] leading-none font-semibold whitespace-nowrap shadow-[3px_3px_0_var(--color-ink)]"
        >
          <b className="font-display text-base leading-none font-black">{count}</b>
          {pluralize(count, ACTIVE_FORMS)}
        </p>
      )}
    </div>
  );
}

// Розділ панелі: заголовок h3, праворуч — поточне значення (наліпка), під ним — керування.
// Розділи відокремлені пунктиром; відступи щільні, щоб липка картка вміщала більше фільтрів
function FilterGroup({ title, titleId, value, children }) {
  return (
    <div className="border-t-[2.5px] border-dashed border-ink/25 pt-4 first:border-t-0 first:pt-0">
      <div className="mb-2.5 flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <h3 id={titleId} className="text-base leading-tight tracking-[-0.02em]">
          {title}
        </h3>
        {value}
      </div>
      {children}
    </div>
  );
}

// Значення повзунка: лимонна наліпка, а без обмеження — біла
function ValueSticker({ active, children }) {
  return (
    <Sticker tone={active ? 'lemon' : 'white'} size="sm" rotate={-2} aria-hidden="true">
      {children}
    </Sticker>
  );
}

// Складність трьома стовпчиками, як на картці рецепта; колір — колір тексту пігулки
function DifficultyBars({ level }) {
  return (
    <span aria-hidden="true" className="inline-flex items-end gap-0.5">
      {BAR_HEIGHTS.map((height, bar) => (
        <span
          key={height}
          className={`w-1.5 rounded-[2px] border-2 border-current ${height} ${bar < level ? 'bg-current' : ''}`}
        />
      ))}
    </span>
  );
}

// Панель фільтрів каталогу. Одна й та сама на комп’ютері (липка картка ліворуч) і на телефоні
// (шторка знизу). filters — те, що в адресі; ranges — чернетка повзунків, яка потрапляє
// в адресу із затримкою. onChange(зміна) одразу пише зміну в адресу, onRangesChange — у чернетку
export default function FilterPanel({
  filters,
  ranges,
  categories,
  names,
  onChange,
  onRangesChange,
  onRemember,
}) {
  const id = useId();
  const kcalFrom = ranges.kcalMin ?? 0;
  const kcalTo = ranges.kcalMax ?? KCAL_MAX;

  // Повторне натискання на обрану категорію знімає її;
  // «Усі», коли категорію не обрано, нічого не робить
  function chooseCategory(slug) {
    const next = filters.category === slug ? '' : slug;
    if (next !== filters.category) onChange({ category: next });
  }

  // Так само з рейтингом: обраний ще раз — без обмеження
  function chooseRating(value) {
    const next = filters.minRating === value ? undefined : value;
    if (next !== filters.minRating) onChange({ minRating: next });
  }

  function toggleDifficulty(code) {
    const { difficulty } = filters;
    onChange({
      difficulty: difficulty.includes(code)
        ? difficulty.filter((item) => item !== code)
        : [...difficulty, code],
    });
  }

  // Повзунки «від» і «до» не розходяться: якщо «від» заїхав за «до», «до» їде слідом, і навпаки.
  // 0 на «від» і 1200 на «до» — без меж (undefined)
  function changeKcal(from, to) {
    onRangesChange({
      ...ranges,
      kcalMin: from === 0 ? undefined : from,
      kcalMax: to === KCAL_MAX ? undefined : to,
    });
  }

  // Продукт з одного списку переноситься, якщо він уже є в іншому
  function pickIngredient(list, other, ingredient) {
    onRemember(ingredient);
    onChange({
      [list]: [...filters[list], ingredient.id],
      [other]: filters[other].filter((item) => item !== ingredient.id),
    });
  }

  let categoryChips;
  if (categories.loading) {
    categoryChips = (
      <div aria-hidden="true" className="flex flex-wrap gap-1.5">
        {CATEGORY_SKELETONS.map((width) => (
          <Skeleton key={width} className={`h-11 rounded-full border-3 border-ink/30 ${width}`} />
        ))}
      </div>
    );
  } else if (categories.error) {
    categoryChips = (
      <div className="flex flex-wrap items-center gap-3 rounded-tile border-3 border-dashed border-ink/40 p-3 text-sm font-semibold">
        Не вдалося завантажити категорії
        <Button size="sm" onClick={categories.reload}>
          Ще раз
        </Button>
      </div>
    );
  } else {
    categoryChips = (
      <div role="group" aria-labelledby={`${id}-category`} className="flex flex-wrap gap-1.5">
        <Chip size="sm" pressed={!filters.category} onClick={() => chooseCategory('')}>
          Усі
        </Chip>
        {(categories.data ?? []).map((category) => (
          <Chip
            key={category.id}
            size="sm"
            pressed={filters.category === category.slug}
            onClick={() => chooseCategory(category.slug)}
            className="pl-1.5"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink bg-white">
              <CategoryIcon slug={category.slug} className="size-5" />
            </span>
            {category.name}
          </Chip>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <FilterGroup title="Категорія" titleId={`${id}-category`}>
        {categoryChips}
      </FilterGroup>

      <FilterGroup
        title="Час приготування"
        titleId={`${id}-time`}
        value={
          <ValueSticker active={ranges.maxTime !== undefined}>
            <Icon name="clock" className="size-[15px]" />
            {timeLabel(ranges.maxTime)}
          </ValueSticker>
        }
      >
        <RangeField
          aria-labelledby={`${id}-time`}
          min={0}
          max={TIME_ANY}
          value={timePosition(ranges.maxTime)}
          valueText={timeLabel(ranges.maxTime)}
          onChange={(position) =>
            onRangesChange({
              ...ranges,
              maxTime: position === TIME_ANY ? undefined : TIME_STOPS[position],
            })
          }
        />
        <p aria-hidden="true" className={SCALE}>
          <span>{formatMinutes(TIME_STOPS[0])}</span>
          <span>будь-який</span>
        </p>
      </FilterGroup>

      <FilterGroup
        title="Калорії на порцію"
        titleId={`${id}-kcal`}
        value={
          <ValueSticker active={ranges.kcalMin !== undefined || ranges.kcalMax !== undefined}>
            <Icon name="flame" className="size-[15px]" />
            {kcalLabel(ranges)}
          </ValueSticker>
        }
      >
        <div className="grid grid-cols-[2.2rem_minmax(0,1fr)] items-center gap-x-2">
          <span id={`${id}-kcal-from`} className="text-sm font-bold">
            від
          </span>
          <RangeField
            aria-labelledby={`${id}-kcal ${id}-kcal-from`}
            min={0}
            max={KCAL_MAX}
            step={KCAL_STEP}
            fill="end"
            value={kcalFrom}
            valueText={kcalFrom === 0 ? 'без нижньої межі' : formatKcal(kcalFrom)}
            onChange={(from) => changeKcal(from, Math.max(kcalTo, from))}
          />
          <span id={`${id}-kcal-to`} className="text-sm font-bold">
            до
          </span>
          <RangeField
            aria-labelledby={`${id}-kcal ${id}-kcal-to`}
            min={0}
            max={KCAL_MAX}
            step={KCAL_STEP}
            value={kcalTo}
            valueText={kcalTo === KCAL_MAX ? 'без верхньої межі' : formatKcal(kcalTo)}
            onChange={(to) => changeKcal(Math.min(kcalFrom, to), to)}
          />
        </div>
        <p aria-hidden="true" className={`${SCALE} pl-[2.7rem]`}>
          <span>0</span>
          <span>{KCAL_MAX}+</span>
        </p>
      </FilterGroup>

      <FilterGroup title="Складність" titleId={`${id}-difficulty`}>
        <div role="group" aria-labelledby={`${id}-difficulty`} className="flex flex-wrap gap-1.5">
          {DIFFICULTY_OPTIONS.map(({ code, label, level }) => (
            <Chip
              key={code}
              size="sm"
              pressed={filters.difficulty.includes(code)}
              onClick={() => toggleDifficulty(code)}
            >
              <DifficultyBars level={level} />
              {label}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Рейтинг" titleId={`${id}-rating`}>
        <div role="group" aria-labelledby={`${id}-rating`} className="flex flex-wrap gap-1.5">
          {RATING_OPTIONS.map(({ value, label }) => (
            <Chip
              key={label}
              size="sm"
              pressed={filters.minRating === value}
              onClick={() => chooseRating(value)}
            >
              {value !== undefined && (
                <Icon name="star" className="size-4 shrink-0 fill-lemon stroke-[2.2px]" />
              )}
              {label}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title={<label htmlFor={`${id}-include`}>Має бути</label>}>
        <IngredientPicker
          inputId={`${id}-include`}
          label="Має бути"
          hint="Рецепти, де є всі ці продукти"
          placeholder="Наприклад, сир"
          tone="include"
          ids={filters.include}
          otherIds={filters.exclude}
          otherLabel="Без"
          names={names}
          onPick={(ingredient) => pickIngredient('include', 'exclude', ingredient)}
          onRemove={(removed) =>
            onChange({ include: filters.include.filter((item) => item !== removed) })
          }
        />
      </FilterGroup>

      <FilterGroup title={<label htmlFor={`${id}-exclude`}>Без</label>}>
        <IngredientPicker
          inputId={`${id}-exclude`}
          label="Без"
          hint="Сховаємо рецепти з цими продуктами"
          placeholder="Наприклад, цибуля"
          tone="exclude"
          ids={filters.exclude}
          otherIds={filters.include}
          otherLabel="Має бути"
          names={names}
          onPick={(ingredient) => pickIngredient('exclude', 'include', ingredient)}
          onRemove={(removed) =>
            onChange({ exclude: filters.exclude.filter((item) => item !== removed) })
          }
        />
      </FilterGroup>

      <p className="flex items-center gap-2 font-hand text-[1.25rem] leading-[1.1] font-bold">
        <Sparkle tone="pink" className="size-5 shrink-0" />
        посиланням на ці фільтри можна поділитися
      </p>
    </div>
  );
}
