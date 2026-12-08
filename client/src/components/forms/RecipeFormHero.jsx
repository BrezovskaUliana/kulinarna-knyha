import { useReveal } from '../../hooks/useReveal.js';
import { Sparkle, SquiggleArrow, Steam } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import Icon from '../icons/Icon.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';

// Верхня смуга сторінки рецепта-форми на рожевому тлі в клітинку, як розділ рецепта в дизайні.
// Як і на інших сторінках, вона заходить під липку шапку (від’ємний відступ угору дорівнює
// висоті шапки). Ліворуч — шлях назад, надзаголовок, заголовок з лимонною плашкою й рукописна
// підказка, праворуч — наліпка з ковпаком і парою (від 640 px). recipe — рецепт, який
// редагують: тоді поруч з надзаголовком його статус, а під заголовком назва
export default function RecipeFormHero({ editing, recipe, backTo, backLabel }) {
  const revealRef = useReveal();

  return (
    <section
      aria-labelledby="recipe-form-title"
      className="relative isolate -mt-(--header-h) overflow-x-clip border-b-3 border-ink bg-grid-pink pt-(--header-h)"
    >
      <div className="page-container relative grid items-center gap-x-12 pt-4 pb-11 lg:grid-cols-[minmax(0,1fr)_auto] max-sm:pb-9">
        <div ref={revealRef} className="max-lg:pr-36 max-sm:pr-0">
          <Button to={backTo} variant="ghost" size="sm">
            <span aria-hidden="true">←</span> {backLabel}
          </Button>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <p className="eyebrow">
              <Icon name="chef" className="size-[18px] shrink-0 stroke-[4.5]" />
              Кухня автора
            </p>
            {recipe && <StatusBadge status={recipe.status} />}
          </div>
          {/* Плашка нахилена на 2°: текст, який читають, сильніше не нахиляємо */}
          <h1 id="recipe-form-title" className="page-title mt-5">
            {editing ? 'Редагування' : 'Новий'}{' '}
            <span className="inline-block -rotate-2 rounded-[0.2em] border-3 border-ink bg-lemon px-[0.18em] pb-[0.06em] shadow-[5px_5px_0_var(--color-ink)] max-sm:shadow-[3px_3px_0_var(--color-ink)]">
              {editing ? 'рецепта' : 'рецепт'}
            </span>
          </h1>
          {recipe && (
            <p className="mt-4 text-[1.08rem] leading-snug font-bold [overflow-wrap:anywhere]">
              «{recipe.title}»
            </p>
          )}
          <p className="mt-4 flex max-w-[36em] -rotate-1 items-end gap-2 font-hand text-[clamp(1.35rem,2vw,1.7rem)] leading-[1.05] font-bold">
            розпиши так, щоб приготував навіть першокурсник
            <SquiggleArrow className="h-[46px] w-[86px] shrink-0 translate-y-3 -scale-x-100 max-sm:hidden" />
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative lg:mt-12 max-lg:absolute max-lg:top-1/2 max-lg:right-0 max-lg:-translate-y-1/3 max-sm:hidden"
        >
          <Steam className="absolute -top-16 left-1/2 h-14 w-20 -translate-x-1/2 text-ink max-lg:-top-12 max-lg:h-10 max-lg:w-14" />
          <Sticker
            tone="white"
            rotate={-5}
            size="lg"
            className="size-[150px] justify-center shadow-md max-lg:size-[108px]"
          >
            <Icon name="chef" className="size-[86px] max-lg:size-[62px]" />
          </Sticker>
          <Sticker
            tone="lime"
            rotate={2}
            className="absolute -bottom-4 -left-14 whitespace-nowrap max-lg:hidden"
          >
            {editing ? 'нова версія' : '+1 рецепт'}
          </Sticker>
          <Sparkle tone="lemon" className="absolute -top-3 -right-6 size-9" />
          <Sparkle
            tone="sky"
            className="absolute -right-8 bottom-6 size-6 [animation-delay:-1.2s]"
          />
        </div>
      </div>
    </section>
  );
}
