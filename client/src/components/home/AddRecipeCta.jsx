import { useReveal } from '../../hooks/useReveal.js';
import { Sparkle, Squiggle, Steam } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';

// Що містить рецепт на малюнку-картці праворуч
const RECIPE_PARTS = ['інгредієнти з грамами', 'кроки приготування', 'фото страви'];

// Малюнок: заповнена картка рецепта зі скотчем, ковпаком у лимонному кружечку, парою
// й наліпкою «+1 рецепт». Декоративний — усе, що він показує, сказано в тексті поруч
function RecipeCardDoodle() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-[min(100%,300px)] rotate-4">
      <Tape tone="lemon" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
      <div className="rounded-tile border-3 border-ink bg-white px-6 pt-14 pb-7 shadow-md">
        <div className="relative mx-auto grid size-24 place-items-center rounded-full border-3 border-ink bg-lemon shadow-sm max-sm:size-20">
          <Steam className="absolute -top-11 left-1/2 h-10 w-14 -translate-x-1/2 text-ink" />
          <Icon name="chef" className="size-14 max-sm:size-12" />
        </div>
        <ul className="mt-6 flex flex-col gap-3">
          {RECIPE_PARTS.map((part) => (
            <li key={part} className="flex items-center gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-lime">
                <Icon name="check" className="size-4" />
              </span>
              <span className="font-hand text-[1.35rem] leading-none font-bold">{part}</span>
            </li>
          ))}
        </ul>
      </div>
      <Sticker tone="lime" rotate={-8} className="absolute -bottom-5 -left-6 max-sm:-left-2">
        +1 рецепт
      </Sticker>
      <Sparkle tone="white" className="absolute -top-7 -right-5 size-10" />
      <Sparkle
        tone="lemon"
        className="absolute -right-7 bottom-12 size-7 [animation-delay:-1.2s]"
      />
    </div>
  );
}

// Завершальна смуга сторінки: заклик додати власний рецепт на рожевій картці-наліпці
// в клітинку. Картка з’являється, коли до неї докрутили (useReveal), і тоді ж під словом
// «рецепт» домальовується риска. Гість після кнопки потрапить на вхід, а звідти — назад
// до форми (це робить ProtectedRoute). Картка нахилена на −1°, тож надзаголовок і рукописна
// примітка всередині нахилені лише на −1°: разом виходить −2°, як і в інших місцях сайту.
// Нижнього відступу в смуги немає — відстань до підвалу задає його власний верхній відступ
export default function AddRecipeCta() {
  const revealRef = useReveal();

  return (
    <section aria-labelledby="add-recipe-title" className="pt-[clamp(24px,3vw,40px)]">
      <div className="page-container">
        <div
          ref={revealRef}
          style={{ '--tilt': '-1deg' }}
          className="tilt relative grid items-center gap-x-10 gap-y-14 rounded-card border-3 border-ink bg-grid-pink px-[clamp(22px,5vw,64px)] py-[clamp(40px,5vw,64px)] shadow-lg md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
        >
          <Tape tone="sky" className="-top-4 left-[12%] -rotate-6" />
          <Tape tone="lemon" className="-top-4 right-[14%] rotate-5 max-md:hidden" />

          <div>
            <p className="eyebrow -rotate-1">
              <Icon
                name="sparkle"
                className="size-[18px] shrink-0 fill-lemon stroke-ink stroke-[1.5px]"
              />
              Є фірмова страва?
            </p>
            <h2 id="add-recipe-title" className="mt-5 page-title">
              Додай свій{' '}
              <span className="relative isolate inline-block">
                рецепт
                <Squiggle tone="lemon" />
              </span>
            </h2>
            <p className="mt-4 max-w-[34em] text-[clamp(1rem,1.2vw,1.12rem)] leading-[1.55]">
              Запиши інгредієнти з грамами, кроки й додай фото, а калорії на порцію сайт порахує
              сам. Інші кухарі зможуть оцінити страву й одним кліком скласти з неї список покупок.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button variant="primary" size="lg" iconAfter="arrow" to="/recipes/new">
                Додати рецепт
              </Button>
              <p className="flex -rotate-1 items-center gap-2 font-hand text-[1.45rem] leading-[1.05] font-bold">
                <Sparkle tone="white" className="size-5 shrink-0" />
                перед публікацією рецепт перегляне модератор
              </p>
            </div>
          </div>

          <RecipeCardDoodle />
        </div>
      </div>
    </section>
  );
}
