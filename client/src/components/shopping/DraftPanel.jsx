import { useId } from 'react';
import { Link } from 'react-router';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import Stepper from '../ui/Stepper.jsx';
import TextField from '../ui/TextField.jsx';
import { useShoppingDraft } from '../../hooks/useShoppingDraft.js';

// Скільки рецептів приймає сервер в одному списку (shoppingListCreateSchema)
const MAX_RECIPES = 20;

const DOTS = [
  'bg-lemon',
  'bg-lime',
  'bg-sky',
  'bg-pink',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];

// Кругла коралова кнопка «прибрати»: під курсором «втискається» в папір
const REMOVE_BUTTON =
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-3 border-ink bg-coral text-ink shadow-xs transition-[translate,box-shadow] duration-150 ease-spring hover:translate-0.5 hover:shadow-none active:translate-[2px]';

// Підказка під кнопкою: чому вона вимкнена, що буде з чернеткою гостя, або як рахуємо продукти
function hintFor({ tooMany, guest }) {
  if (tooMany) return `В одному списку може бути до ${MAX_RECIPES} рецептів: прибери зайві.`;
  if (guest) return 'чернетка дочекається тебе після входу';
  return 'однакові продукти з різних рецептів складемо разом';
}

// Ліва колонка «Чернетка»: рецепти, які користувач зібрав кнопкою «До списку покупок», з порціями,
// і форма, що перетворює чернетку на збережений список. Створює список сторінка (onCreate)
export default function DraftPanel({ guest, authLoading, creating, onCreate }) {
  const { items, updateServings, removeRecipe } = useShoppingDraft();
  const hintId = useId();

  if (items.length === 0) {
    return (
      <EmptyState
        headingLevel={3}
        icon="cart"
        title="Чернетка порожня"
        text="Відкрий рецепт і натисни «До списку покупок»: він з’явиться тут."
        action={
          <Button to="/recipes" variant="primary" iconAfter="arrow">
            До каталогу
          </Button>
        }
      />
    );
  }

  const tooMany = items.length > MAX_RECIPES;

  function handleSubmit(event) {
    event.preventDefault();
    onCreate(new FormData(event.currentTarget).get('title').trim());
  }

  return (
    <div className="relative rounded-card border-3 border-ink bg-white px-6 pt-9 pb-7 shadow-md max-sm:px-4 max-sm:pt-8 max-sm:pb-5">
      <Tape tone="lime" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />

      {/* Номер у кружечку лише для очей: позицію в нумерованому списку називає програма зчитування */}
      <ol aria-label="Рецепти в чернетці" className="grid gap-3.5">
        {items.map((item, index) => (
          <li
            key={item.recipeId}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-3 rounded-tile border-3 border-ink bg-white py-3 pr-3 pl-3.5 shadow-xs max-sm:gap-x-2.5 max-sm:pl-2.5 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
          >
            <span
              aria-hidden="true"
              className={`grid size-10 place-items-center rounded-full border-3 border-ink font-display text-[0.95rem] leading-none font-black shadow-xs max-sm:size-9 ${DOTS[index % DOTS.length]}`}
            >
              {index + 1}
            </span>
            <Link
              to={`/recipes/${item.slug}`}
              className="inline-flex min-h-11 items-center font-display text-[1.04rem] leading-[1.2] font-bold tracking-[-0.01em] [overflow-wrap:anywhere] underline decoration-transparent decoration-3 underline-offset-4 transition-colors hover:decoration-sky max-sm:text-[0.96rem]"
            >
              {item.title}
            </Link>
            <Stepper
              value={item.servings}
              onChange={(servings) => updateServings(item.recipeId, servings)}
              label={`Порції для «${item.title}»`}
              className="col-span-3 col-start-1 row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1"
            />
            <button
              type="button"
              aria-label={`Прибрати «${item.title}» з чернетки`}
              onClick={() => removeRecipe(item.recipeId)}
              className={`${REMOVE_BUTTON} col-start-3 row-start-1 sm:col-start-4`}
            >
              <Icon name="close" className="size-5" />
            </button>
          </li>
        ))}
      </ol>

      <form
        onSubmit={handleSubmit}
        className="mt-7 grid gap-5 border-t-3 border-dashed border-ink pt-6"
      >
        <TextField
          name="title"
          label="Назва списку"
          hint="необов’язково"
          placeholder="Наприклад, покупки на вихідні"
          maxLength={100}
          autoComplete="off"
        />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button
            type="submit"
            variant="success"
            size="lg"
            icon="cart"
            loading={creating}
            disabled={authLoading || tooMany}
            aria-describedby={hintId}
            className="max-sm:w-full max-sm:whitespace-normal"
          >
            {guest ? 'Увійти й сформувати' : 'Сформувати список'}
          </Button>
          <p
            id={hintId}
            className={
              tooMany
                ? 'text-[0.95rem] leading-snug font-bold'
                : '-rotate-1 font-hand text-[1.4rem] leading-[1.1] font-bold'
            }
          >
            {hintFor({ tooMany, guest })}
          </p>
        </div>
      </form>
    </div>
  );
}
