import { useCallback, useId, useRef, useState } from 'react';
import { PRODUCT_GROUP_LABELS } from '@cookbook/shared';
import Icon from '../icons/Icon.jsx';
import Chip from '../ui/Chip.jsx';
import { fieldClass } from '../ui/fieldStyles.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { getIngredients } from '../../services/ingredients.js';
import { pluralize } from '../../utils/format.js';
import { ingredientName } from './filters.js';

const SUGGESTION_LIMIT = 8;
// Підказки шукаємо, коли користувач на мить перестав друкувати
const TYPING_DELAY = 250;

// «Має бути» — лаймові пігулки з плюсом, «Без» — коралові з мінусом
const TONES = {
  include: { chip: 'bg-lime!', icon: 'plus' },
  exclude: { chip: 'bg-coral!', icon: 'minus' },
};

// Поле з підказками інгредієнтів (WAI-ARIA combobox): фокус лишається в полі, активна підказка —
// в aria-activedescendant. Список стоїть у потоці сторінки, тож панель, що гортається, його не
// обрізає. ids — обрані тут, otherIds — у сусідньому списку: звідти продукт переноситься сюди
export default function IngredientPicker({
  inputId,
  label,
  hint,
  placeholder,
  tone,
  ids,
  otherIds,
  otherLabel,
  names,
  onPick,
  onRemove,
}) {
  const listboxId = useId();
  const hintId = useId();
  const inputRef = useRef(null);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const typed = text.trim();
  const query = useDebounce(typed, TYPING_DELAY);
  const loadSuggestions = useCallback(
    (signal) =>
      query
        ? getIngredients({ q: query, limit: SUGGESTION_LIMIT }, { signal })
        : Promise.resolve(null),
    [query],
  );
  const suggestions = useAsync(loadSuggestions);

  // Уже обрані в цьому списку не пропонуємо вдруге
  const options = (suggestions.data?.items ?? []).filter((item) => !ids.includes(item.id));
  const searching = typed !== '' && (suggestions.loading || query !== typed);
  const popupOpen = open && typed !== '';
  const expanded = popupOpen && options.length > 0;
  const activeIndex = active < options.length ? active : -1;
  const activeOption = expanded && activeIndex >= 0 ? options[activeIndex] : undefined;
  const optionId = (item) => `${listboxId}-${item.id}`;

  let message = 'Нічого не знайшли';
  if (suggestions.error) message = 'Не вдалося завантажити підказки';
  else if (searching) message = 'Шукаємо…';

  // Що оголосити програмі зчитування, коли список оновився
  let status = '';
  if (popupOpen && !searching) {
    status = options.length
      ? `${options.length} ${pluralize(options.length, ['підказка', 'підказки', 'підказок'])}`
      : message;
  }

  function pick(item) {
    onPick(item);
    setText('');
    setActive(-1);
    setOpen(false);
    inputRef.current.focus();
  }

  // Стрілки ходять по колу; без активної підказки «вниз» стає на першу, «вгору» — на останню
  function moveActive(step) {
    setOpen(true);
    if (options.length === 0) return;
    if (activeIndex < 0) setActive(step > 0 ? 0 : options.length - 1);
    else setActive((activeIndex + step + options.length) % options.length);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' && activeOption) {
      event.preventDefault();
      pick(activeOption);
    } else if (event.key === 'Escape' && (popupOpen || text)) {
      // preventDefault не дає Esc закрити заразом і шторку фільтрів на телефоні
      event.preventDefault();
      if (popupOpen) setOpen(false);
      else setText('');
    }
  }

  return (
    <div>
      {hint && (
        <p id={hintId} className="-mt-1.5 mb-2.5 text-sm leading-snug text-ink-soft">
          {hint}
        </p>
      )}
      <div className="relative">
        <Icon
          name="search"
          className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listboxId}
          aria-activedescendant={activeOption ? optionId(activeOption) : undefined}
          aria-describedby={hint ? hintId : undefined}
          value={text}
          placeholder={placeholder}
          onChange={(event) => {
            setText(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className={`${fieldClass(false)} pl-11`}
        />
      </div>

      <div
        className={
          popupOpen ? 'mt-2 rounded-tile border-3 border-ink bg-white p-1.5 shadow-sm' : 'hidden'
        }
      >
        <ul id={listboxId} role="listbox" aria-label={`Підказки: ${label}`}>
          {options.map((item, index) => (
            // Натискання мишею не забирає фокус з поля (preventDefault на mousedown)
            <li
              key={item.id}
              id={optionId(item)}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onMouseMove={() => setActive(index)}
              onClick={() => pick(item)}
              className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-input px-3 py-1.5 leading-tight aria-selected:bg-lemon"
            >
              <span className="font-semibold text-ink">{item.name}</span>
              <span className="shrink-0 text-right text-xs font-semibold text-ink-soft">
                {otherIds.includes(item.id)
                  ? `перенесемо з «${otherLabel}»`
                  : PRODUCT_GROUP_LABELS[item.group]}
              </span>
            </li>
          ))}
        </ul>
        {options.length === 0 && (
          <p className="px-3 py-2.5 text-sm font-semibold text-ink-soft">{message}</p>
        )}
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>

      {ids.length > 0 && (
        <ul aria-label={`Обрано: ${label}`} className="mt-3 flex flex-wrap gap-2">
          {ids.map((id) => {
            const name = ingredientName(names, id);
            return (
              <li key={id}>
                <Chip
                  size="sm"
                  icon={TONES[tone].icon}
                  removeLabel={`Прибрати «${name}» зі списку «${label}»`}
                  onRemove={() => {
                    onRemove(id);
                    inputRef.current.focus();
                  }}
                  className={`animate-pop ${TONES[tone].chip}`}
                >
                  {name}
                </Chip>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
