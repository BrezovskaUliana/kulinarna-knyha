import { useEffect, useRef, useState } from 'react';
import { CircleExclamationPoint } from 'lucide-react';
import { PRODUCT_GROUP_LABELS } from '@cookbook/shared';
import { useDebounce } from '../../hooks/useDebounce.js';
import { getIngredients } from '../../services/ingredients.js';
import { pluralize } from '../../utils/format.js';
import Icon from '../icons/Icon.jsx';
import Badge from '../ui/Badge.jsx';
import FormField from '../ui/FormField.jsx';
import { fieldClass } from '../ui/fieldStyles.js';

// Скільки продуктів показуємо і скільки мілісекунд чекаємо паузи в наборі перед запитом
const LIMIT = 8;
const DEBOUNCE_MS = 250;

// Тримаємо активний варіант у видимій частині списку, що прокручується. Рахуємо самі, а не
// через scrollIntoView: так прокручується лише список, а не вся сторінка
function keepInView(list, index) {
  const option = list?.children[index];
  if (!option) return;
  if (option.offsetTop < list.scrollTop) {
    list.scrollTop = option.offsetTop;
  } else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
  }
}

// Пошук продукту з довідника з випадним списком підказок (шаблон combobox з WAI-ARIA 1.2).
// value — обраний продукт { id, name, group } або null; onSelect(item | null) отримує повний
// об’єкт продукту з відповіді сервера. Поки людина не набирає, у полі назва обраного продукту.
// clearOnSelect — після вибору поле порожніє, а фокус лишається в ньому (пошук «додати продукт»,
// value тоді не передають); excludeIds — id, яких не пропонуємо. `ref` — звичайний проп (React 19), він потрапляє на <input>, тож Controller
// з react-hook-form ставить фокус у поле, коли воно з помилкою
export default function IngredientCombobox({
  id,
  label,
  value = null,
  onSelect,
  error,
  placeholder = 'Почни вводити назву…',
  clearOnSelect = false,
  excludeIds = [],
  required = false,
  ref,
  className = '',
}) {
  // Текст, який людина набирає; null — не набирає, і в полі стоїть назва обраного продукту
  const [query, setQuery] = useState(null);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(null);
  // Остання відповідь сервера разом із запитом, на який вона прийшла
  const [result, setResult] = useState(null);
  const listRef = useRef(null);

  // Обраний продукт змінили ззовні (наприклад, скинули форму): показуємо його назву
  // замість набраного тексту. Перехід на null сюди не потрапляє: його викликає саме набір тексту
  const valueId = value?.id ?? null;
  const [shownId, setShownId] = useState(valueId);
  if (valueId !== shownId) {
    setShownId(valueId);
    if (valueId !== null) setQuery(null);
  }

  const term = query?.trim() ?? '';
  const debouncedTerm = useDebounce(term, DEBOUNCE_MS);

  // Новий запит скасовує попередній, а відповідь скасованого запиту відкидаємо: повільна
  // відповідь на «кар» не затре вже показані підказки для «карт»
  useEffect(() => {
    if (!debouncedTerm) return;
    const controller = new AbortController();
    const finish = (patch) => {
      if (!controller.signal.aborted) setResult({ term: debouncedTerm, items: [], ...patch });
    };
    getIngredients({ q: debouncedTerm, limit: LIMIT }, { signal: controller.signal }).then(
      (data) => finish({ items: data.items }),
      (requestError) => finish({ error: requestError }),
    );
    return () => controller.abort();
  }, [debouncedTerm]);

  const expanded = open && term !== '';
  // Поки немає відповіді саме на поточний текст (чекаємо паузи або сервера) — іде пошук
  const loading = result?.term !== term;
  const failed = !loading && Boolean(result.error);
  const found = loading ? [] : result.items;
  const options = found.filter((item) => !excludeIds.includes(item.id));
  const activeIndex = options.findIndex((item) => item.id === activeId);

  // Рядок у списку замість варіантів і текст для програм зчитування з екрана
  let status = '';
  if (loading) status = 'Шукаємо…';
  else if (failed) status = result.error.message || 'Не вдалося завантажити продукти';
  else if (found.length === 0) status = 'Нічого не знайшли';
  else if (options.length === 0) status = 'Усе знайдене вже додано';
  let announcement = '';
  if (expanded && !loading) {
    announcement =
      options.length > 0
        ? `Знайдено ${options.length} ${pluralize(options.length, ['продукт', 'продукти', 'продуктів'])}`
        : status;
  }

  function close() {
    setOpen(false);
    setActiveId(null);
  }

  function pick(item) {
    onSelect(item);
    setQuery(clearOnSelect ? '' : null);
    close();
  }

  function handleChange(event) {
    // Перший символ після вибору: текст уже не відповідає обраному продукту
    if (query === null && value) onSelect(null);
    setQuery(event.target.value);
    setOpen(true);
    setActiveId(null);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!term) return;
      event.preventDefault();
      if (!expanded) {
        setOpen(true);
        return;
      }
      if (options.length === 0) return;
      // Стрілки ходять по колу: з останнього варіанта на перший і навпаки
      const next =
        event.key === 'ArrowDown'
          ? (activeIndex + 1) % options.length
          : (activeIndex <= 0 ? options.length : activeIndex) - 1;
      setActiveId(options[next].id);
      keepInView(listRef.current, next);
    } else if (event.key === 'Enter' && expanded) {
      // Поки список відкритий, Enter обирає продукт і не надсилає форму
      event.preventDefault();
      if (activeIndex >= 0) pick(options[activeIndex]);
    } else if (event.key === 'Escape' && expanded) {
      event.preventDefault();
      close();
    }
  }

  return (
    <FormField id={id} label={label} error={error} required={required} className={className}>
      {(fieldProps) => {
        const listId = `${fieldProps.id}-listbox`;
        const optionId = (item) => `${fieldProps.id}-option-${item.id}`;

        return (
          <div className="relative">
            <input
              ref={ref}
              type="text"
              role="combobox"
              aria-expanded={expanded}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                expanded && activeIndex >= 0 ? optionId(options[activeIndex]) : undefined
              }
              autoComplete="off"
              spellCheck={false}
              placeholder={placeholder}
              value={query ?? value?.name ?? ''}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onBlur={close}
              {...fieldProps}
              className={`pl-12 ${fieldClass(error)}`}
            />
            <Icon
              name="search"
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink"
            />
            {/* Клік у списку не забирає фокус із поля, тож воно не закривається до вибору */}
            <div
              hidden={!expanded}
              onMouseDown={(event) => event.preventDefault()}
              className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-tile border-3 border-ink bg-white shadow-md"
            >
              <ul
                ref={listRef}
                id={listId}
                role="listbox"
                aria-label={label}
                hidden={options.length === 0}
                className="relative max-h-72 overflow-y-auto overscroll-contain"
              >
                {options.map((item, index) => {
                  const active = index === activeIndex;
                  return (
                    <li
                      key={item.id}
                      id={optionId(item)}
                      role="option"
                      aria-selected={active}
                      onClick={() => pick(item)}
                      className={`flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t-2 border-ink/10 px-4 py-2 text-ink first:border-t-0 ${active ? 'bg-lemon' : 'hover:bg-lemon/40'}`}
                    >
                      <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">
                        {item.name}
                      </span>
                      <Badge>{PRODUCT_GROUP_LABELS[item.group] ?? item.group}</Badge>
                    </li>
                  );
                })}
              </ul>
              {status &&
                (failed ? (
                  <p className="flex items-start gap-1.5 px-4 py-3 text-sm font-semibold text-ink">
                    <CircleExclamationPoint
                      strokeWidth={2.5}
                      className="mt-px size-4 shrink-0 fill-coral text-ink"
                    />
                    {status}
                  </p>
                ) : (
                  <p className="px-4 py-2.5 font-hand text-[1.35rem] leading-tight font-bold text-ink-soft">
                    {status}
                  </p>
                ))}
            </div>
            <p role="status" className="sr-only">
              {announcement}
            </p>
          </div>
        );
      }}
    </FormField>
  );
}
