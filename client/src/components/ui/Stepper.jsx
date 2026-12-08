import { useState } from 'react';
import Icon from '../icons/Icon.jsx';
import { formatNumber, pluralize } from '../../utils/format.js';

const SERVING_WORDS = ['порція', 'порції', 'порцій'];

// Кругла лимонна кнопка «−» / «+»: під курсором рожевіє й «натискається», вимкнена — сіра й утоплена
const STEP_BUTTON =
  'grid size-[46px] shrink-0 cursor-pointer place-items-center rounded-full border-3 border-ink bg-lemon text-ink shadow-[3px_3px_0_var(--color-ink)] transition-[translate,box-shadow,background-color] duration-150 ease-spring enabled:hover:translate-px enabled:hover:bg-pink enabled:hover:shadow-xs enabled:active:translate-[3px] enabled:active:shadow-none disabled:translate-[3px] disabled:cursor-not-allowed disabled:bg-ink/7 disabled:opacity-60 disabled:shadow-none';

// Лічильник порцій. baseValue — кількість порцій у рецепті: поруч з'являється нотатка
// «×1,25 від рецепта». Число й нотатка підстрибують лише після того, як користувач натиснув
// кнопку, — тоді ж область статусу починає озвучувати нове значення
export default function Stepper({
  value,
  onChange,
  min = 1,
  max = 50,
  baseValue,
  label = 'Кількість порцій',
  className = '',
}) {
  const [touched, setTouched] = useState(false);
  const word = pluralize(value, SERVING_WORDS);
  const showFactor = baseValue > 0 && value !== baseValue;
  const factor = formatNumber(value / baseValue, 2);

  function change(next) {
    setTouched(true);
    onChange(next);
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`}
    >
      <div className="flex items-center gap-1.5 rounded-full border-3 border-ink bg-white p-[5px] shadow-sm">
        <button
          type="button"
          aria-label="Зменшити кількість порцій"
          disabled={value <= min}
          onClick={() => change(value - 1)}
          className={STEP_BUTTON}
        >
          <Icon name="minus" className="size-5" />
        </button>
        {/* Після першої зміни значення читає область статусу нижче, тож видиме число
            ховаємо від програм зчитування — щоб не звучало двічі */}
        <div aria-hidden={touched || undefined} className="flex min-w-[78px] flex-col items-center">
          <span
            key={value}
            className={`inline-block font-display text-[1.6rem] leading-none font-black ${touched ? 'animate-num' : ''}`}
          >
            {value}
          </span>
          <span className="text-[0.76rem] leading-[1.2] font-semibold text-ink-soft">{word}</span>
        </div>
        <button
          type="button"
          aria-label="Збільшити кількість порцій"
          disabled={value >= max}
          onClick={() => change(value + 1)}
          className={STEP_BUTTON}
        >
          <Icon name="plus" className="size-5" />
        </button>
      </div>
      {showFactor && (
        // Рукописна нотатка, підкреслена лимонним маркером; на ширших екранах стоїть перед лічильником
        <span
          key={factor}
          className={`-rotate-2 bg-[linear-gradient(transparent_55%,var(--color-lemon)_55%_90%,transparent_90%)] px-1 font-hand text-[1.55rem] leading-none font-bold whitespace-nowrap sm:order-first ${touched ? 'animate-pop' : ''}`}
        >
          ×{factor} від рецепта
        </span>
      )}
      <p role="status" className="sr-only">
        {touched ? `${value} ${word}` : ''}
      </p>
    </div>
  );
}
