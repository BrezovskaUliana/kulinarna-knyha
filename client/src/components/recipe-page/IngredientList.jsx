import { useState } from 'react';
import { formatQuantity } from '@cookbook/shared';
import Checkbox from '../ui/Checkbox.jsx';
import Stepper from '../ui/Stepper.jsx';
import { pluralize } from '../../utils/format.js';
import { BLOCK_TITLE, SERVINGS_ACCUSATIVE } from './recipeLayout.js';

const QUANTITY = 'shrink-0 rounded-tag border-[2.5px] border-ink leading-none whitespace-nowrap';

// Кількість у «пігулці» праворуч: «За смаком» — рукописом у пунктирній рамці, решта — лимонна.
// Ключ — сам текст, тож після зміни порцій пігулка створюється заново: підстрибує й наливається
// лимонним із білого (flash вмикається лише після зміни порцій, не під час першого показу)
function Quantity({ line, flash }) {
  const text = formatQuantity(line.quantity, line.unit);

  if (typeof line.quantity !== 'number' || line.unit === 'to_taste') {
    return (
      <span
        className={`${QUANTITY} border-dashed bg-white px-[0.6em] py-[0.22em] font-hand text-[1.25rem] font-bold`}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      key={text}
      className={`${QUANTITY} bg-lemon px-[0.7em] py-[0.38em] font-display text-[0.95rem] font-extrabold tracking-[-0.01em] max-sm:text-[0.84rem] ${flash ? 'animate-qty transition-colors duration-500 starting:bg-white' : ''}`}
    >
      {text}
    </span>
  );
}

// Інгредієнти на вибрану кількість порцій: заголовок із лічильником порцій і рядки
// з прапорцями. Позначки прив’язані до id рядка, тож лишаються, коли порції змінюються.
// На папері лічильника немає — кількість порцій дописано в заголовок
export default function IngredientList({ lines, servings, baseServings, onServingsChange, flash }) {
  const [checked, setChecked] = useState(() => new Set());

  function toggle(lineId) {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(lineId)) next.delete(lineId);
      else next.add(lineId);
      return next;
    });
  }

  return (
    <section aria-labelledby="ingredients-title" className="mt-[34px]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b-3 border-ink pb-4">
        <h2 id="ingredients-title" className={`mr-auto ${BLOCK_TITLE}`}>
          Інгредієнти
          <span className="hidden print:inline">
            {` на ${servings} ${pluralize(servings, SERVINGS_ACCUSATIVE)}`}
          </span>
        </h2>
        <Stepper
          value={servings}
          onChange={onServingsChange}
          min={1}
          max={50}
          baseValue={baseServings}
          className="screen-only"
        />
      </div>

      <ul className="mt-1">
        {lines.map((line) => (
          <li
            key={line.id}
            className="flex items-center gap-3.5 border-b-2 border-dashed border-ink/30 px-0.5 py-1.5 max-sm:gap-2.5"
          >
            <Checkbox
              strike
              checked={checked.has(line.id)}
              onChange={() => toggle(line.id)}
              className="min-w-0 flex-1"
              label={
                <>
                  {line.name}
                  {line.note && (
                    <small className="block text-[0.86rem] leading-[1.35] font-medium text-ink-soft">
                      {line.note}
                    </small>
                  )}
                </>
              }
            />
            <Quantity line={line} flash={flash} />
          </li>
        ))}
      </ul>
    </section>
  );
}
