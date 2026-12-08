import { useFormContext, useWatch } from 'react-hook-form';
import { pluralize } from '../../utils/format.js';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';

// Лимонна картка-наліпка «Чек-лист»: що вже заповнено. Позначки оновлюються під час набору.
// Картка нахилена на 1°, текст усередині не нахиляється
export default function FormChecklist() {
  const { control } = useFormContext();
  const [title, categoryId, ingredients, steps, imageUrl] = useWatch({
    control,
    name: ['title', 'categoryId', 'ingredients', 'steps', 'imageUrl'],
  });
  // Ті самі мінімуми, що й у схемі: назва й крок — від 3 символів
  const ingredientCount = ingredients.filter((line) => line.ingredientId).length;
  const stepCount = steps.filter((step) => step.text.trim().length >= 3).length;

  const items = [
    { key: 'title', label: 'Назва', done: title.trim().length >= 3 },
    { key: 'category', label: 'Категорія', done: Boolean(categoryId) },
    {
      key: 'ingredients',
      label: `${ingredientCount} ${pluralize(ingredientCount, ['інгредієнт', 'інгредієнти', 'інгредієнтів'])}`,
      done: ingredientCount > 0,
    },
    {
      key: 'steps',
      label: `${stepCount} ${pluralize(stepCount, ['крок', 'кроки', 'кроків'])}`,
      done: stepCount > 0,
    },
    { key: 'photo', label: 'Фото', optional: true, done: Boolean(imageUrl) },
  ];

  return (
    <section
      aria-labelledby="recipe-checklist-title"
      style={{ '--tilt': '1deg' }}
      className="tilt relative rounded-card border-3 border-ink bg-lemon px-6 pt-8 pb-6 shadow-md"
    >
      <Tape tone="pink" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
      <h2 id="recipe-checklist-title" className="text-[1.35rem] leading-tight">
        Чек-лист
      </h2>
      <ul className="mt-4 flex flex-col gap-3">
        {items.map((item) => (
          <li key={item.key} className="flex items-center gap-3 font-semibold text-ink">
            <span
              aria-hidden="true"
              className={`grid size-7 shrink-0 place-items-center rounded-full border-[2.5px] border-ink ${item.done ? 'bg-lime' : 'bg-white'} ${item.optional && !item.done ? 'border-dashed' : ''}`}
            >
              {item.done && <Icon name="check" className="size-4" />}
            </span>
            <span>
              {item.label}
              {item.optional && (
                <span className="font-hand text-[1.25rem] leading-none font-bold text-ink-soft">
                  {' '}
                  (необов’язково)
                </span>
              )}
              <span className="sr-only">{item.done ? ': готово' : ': ще ні'}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
