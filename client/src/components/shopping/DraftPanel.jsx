import { useId, useRef } from 'react';
import { flushSync } from 'react-dom';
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
// Порції (або позначка недоступного рецепта): на телефоні другим рядком, ширше — перед кнопкою
const SERVINGS_SLOT =
  'col-span-3 col-start-1 row-start-2 sm:col-span-1 sm:col-start-3 sm:row-start-1';
const TITLE =
  'font-display text-[1.04rem] leading-[1.2] font-bold tracking-[-0.01em] [overflow-wrap:anywhere] max-sm:text-[0.96rem]';

const titleList = new Intl.ListFormat('uk', { type: 'conjunction' });

// Підказка під кнопкою: чому вона вимкнена, що буде з чернеткою гостя, або як рахуємо продукти
function hintFor({ tooMany, unavailableCount, guest }) {
  if (tooMany) return `В одному списку може бути до ${MAX_RECIPES} рецептів: прибери зайві.`;
  if (unavailableCount === 1) return 'Спершу прибери недоступний рецепт.';
  if (unavailableCount > 1) return 'Спершу прибери недоступні рецепти.';
  if (guest) return 'чернетка дочекається тебе після входу';
  return 'однакові продукти з різних рецептів складемо разом';
}

// «Борщ» більше недоступний… / «Борщ» і «Деруни» більше недоступні… — і що робити далі
function unavailableMessage(unavailable, total) {
  const one = unavailable.length === 1;
  const titles = titleList.format(unavailable.map((item) => `«${item.title}»`));
  const what = one
    ? `${titles} більше недоступний: рецепт видалили або зняли з публікації.`
    : `${titles} більше недоступні: рецепти видалили або зняли з публікації.`;
  const pronoun = one ? 'його' : 'їх';
  const next =
    unavailable.length < total
      ? `Прибери ${pronoun} з чернетки, і список складеться з решти.`
      : `Прибери ${pronoun} з чернетки й додай інші рецепти з каталогу.`;
  return `${what} ${next}`;
}

// Ліва колонка «Чернетка»: рецепти, які користувач зібрав кнопкою «До списку покупок», з порціями,
// і форма, що перетворює чернетку на збережений список. Створює список сторінка (onCreate).
// unavailableIds — рецепти, яких сервер не знайшов: їхні рядки позначено, а список не створиться,
// доки їх не прибрати
export default function DraftPanel({
  guest,
  authLoading,
  creating,
  unavailableIds = [],
  onCreate,
}) {
  const { items, updateServings, removeRecipe } = useShoppingDraft();
  const hintId = useId();
  const submitRef = useRef(null);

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
  const isUnavailable = (item) => unavailableIds.includes(item.recipeId);
  const unavailable = items.filter(isUnavailable);

  function handleSubmit(event) {
    event.preventDefault();
    onCreate(new FormData(event.currentTarget).get('title').trim());
  }

  // Кнопка зникає разом з повідомленням, тож фокус переходить на «Сформувати список»: flushSync
  // одразу прибирає рядки, і кнопка вже ввімкнена. Якщо чернетка спорожніла, кнопки більше немає
  function removeUnavailable() {
    flushSync(() => {
      for (const item of unavailable) removeRecipe(item.recipeId);
    });
    submitRef.current?.focus();
  }

  return (
    <div className="relative rounded-card border-3 border-ink bg-white px-6 pt-9 pb-7 shadow-md max-sm:px-4 max-sm:pt-8 max-sm:pb-5">
      <Tape tone="lime" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />

      {/* Номер у кружечку лише для очей: позицію в нумерованому списку називає програма зчитування */}
      <ol aria-label="Рецепти в чернетці" className="grid gap-3.5">
        {items.map((item, index) => {
          // Недоступний рецепт — «вирізаний» рядок: пунктирна рамка без тіні, знак оклику
          // замість номера, закреслена назва без посилання (сторінки рецепта вже немає)
          // і позначка замість порцій
          const gone = isUnavailable(item);
          return (
            <li
              key={item.recipeId}
              className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-3 rounded-tile border-3 border-ink py-3 pr-3 pl-3.5 max-sm:gap-x-2.5 max-sm:pl-2.5 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] ${gone ? 'border-dashed bg-coral/15' : 'bg-white shadow-xs'}`}
            >
              <span
                aria-hidden="true"
                className={`grid size-10 place-items-center rounded-full border-3 border-ink font-display text-[0.95rem] leading-none font-black shadow-xs max-sm:size-9 ${gone ? 'bg-coral' : DOTS[index % DOTS.length]}`}
              >
                {gone ? '!' : index + 1}
              </span>
              {gone ? (
                <span
                  className={`${TITLE} inline-flex min-h-11 items-center text-ink/70 line-through decoration-coral decoration-3`}
                >
                  {item.title}
                </span>
              ) : (
                <Link
                  to={`/recipes/${item.slug}`}
                  className={`${TITLE} inline-flex min-h-11 items-center underline decoration-transparent decoration-3 underline-offset-4 transition-colors hover:decoration-sky`}
                >
                  {item.title}
                </Link>
              )}
              {gone ? (
                <p
                  className={`${SERVINGS_SLOT} -rotate-1 font-hand text-[1.35rem] leading-none font-bold`}
                >
                  більше недоступний
                </p>
              ) : (
                <Stepper
                  value={item.servings}
                  onChange={(servings) => updateServings(item.recipeId, servings)}
                  label={`Порції для «${item.title}»`}
                  className={SERVINGS_SLOT}
                />
              )}
              <button
                type="button"
                aria-label={`Прибрати «${item.title}» з чернетки`}
                onClick={() => removeRecipe(item.recipeId)}
                className={`${REMOVE_BUTTON} col-start-3 row-start-1 sm:col-start-4`}
              >
                <Icon name="close" className="size-5" />
              </button>
            </li>
          );
        })}
      </ol>

      {/* Область існує завжди: повідомлення, що з’являється після відповіді сервера, програма
          зчитування надійно оголошує */}
      <div role="alert">
        {unavailable.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-tile border-3 border-ink bg-coral/25 px-4 py-3.5 max-sm:px-3.5">
            <p className="flex min-w-0 flex-[1_1_16rem] items-start gap-3 text-[0.95rem] leading-snug font-semibold">
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-coral font-display text-xs font-black"
              >
                !
              </span>
              {unavailableMessage(unavailable, items.length)}
            </p>
            <Button
              variant="danger"
              size="sm"
              icon="close"
              onClick={removeUnavailable}
              className="max-sm:w-full"
            >
              Прибрати з чернетки
            </Button>
          </div>
        )}
      </div>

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
            ref={submitRef}
            type="submit"
            variant="success"
            size="lg"
            icon="cart"
            loading={creating}
            disabled={authLoading || tooMany || unavailable.length > 0}
            aria-describedby={hintId}
            className="max-sm:w-full max-sm:whitespace-normal"
          >
            {guest ? 'Увійти й сформувати' : 'Сформувати список'}
          </Button>
          <p
            id={hintId}
            className={
              tooMany || unavailable.length > 0
                ? 'text-[0.95rem] leading-snug font-bold'
                : '-rotate-1 font-hand text-[1.4rem] leading-[1.1] font-bold'
            }
          >
            {hintFor({ tooMany, unavailableCount: unavailable.length, guest })}
          </p>
        </div>
      </form>
    </div>
  );
}
