import { Sparkle, Squiggle, SquiggleArrow } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import Icon from '../icons/Icon.jsx';
import { useReveal } from '../../hooks/useReveal.js';
import { pluralize } from '../../utils/format.js';

function draftText(count) {
  if (count === 0) return 'чернетка порожня';
  return `у чернетці ${count} ${pluralize(count, ['рецепт', 'рецепти', 'рецептів'])}`;
}

// Верхня смуга сторінки на лимонному тлі в клітинку. Як і на головній, вона заходить під липку
// шапку (від’ємний відступ угору дорівнює висоті шапки). Праворуч — наліпка з візком і, від
// 1000 px, наліпка з кількістю рецептів у чернетці; на телефоні наліпок немає. На папері смуги немає
export default function ShoppingHero({ draftCount }) {
  const revealRef = useReveal();

  return (
    <section
      aria-labelledby="shopping-title"
      className="relative isolate -mt-(--header-h) overflow-x-clip border-b-3 border-ink bg-grid-lemon pt-(--header-h) print:hidden"
    >
      <div className="page-container relative grid items-center gap-x-12 pt-7 pb-12 lg:grid-cols-[minmax(0,1fr)_auto] max-sm:pt-5 max-sm:pb-10">
        {/* Хук появи стоїть на блоці з заголовком: хвиляста риска під словом домальовується */}
        <div ref={revealRef} className="max-lg:pr-40 max-sm:pr-0">
          <p className="eyebrow">
            <Icon name="cart" className="size-[18px] shrink-0" />
            Похід на ринок
          </p>
          <h1 id="shopping-title" className="page-title mt-5 max-sm:mt-4">
            Список{' '}
            <span className="relative isolate inline-block">
              покупок
              <Squiggle />
            </span>
          </h1>
          <p className="mt-4 flex max-w-[36em] -rotate-1 items-end gap-2 font-hand text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.05] font-bold">
            збери рецепти, а ми порахуємо, скільки чого купити
            <SquiggleArrow className="h-[50px] w-[92px] shrink-0 translate-y-3 -scale-x-100 max-lg:hidden" />
          </p>
        </div>

        <Sparkle tone="pink" className="absolute top-5 right-0 size-8 sm:hidden" />
        <div className="relative max-lg:absolute max-lg:top-1/2 max-lg:right-0 max-lg:-translate-y-1/2 max-sm:hidden">
          <Sticker
            aria-hidden="true"
            tone="pink"
            rotate={4}
            size="lg"
            className="size-[150px] justify-center shadow-md max-lg:size-[112px]"
          >
            <Icon name="cart" className="size-[72px] max-lg:size-[54px]" />
          </Sticker>
          <Sparkle tone="white" className="absolute -top-4 -left-5 size-9" />
          <Sparkle
            tone="sky"
            className="absolute -right-6 bottom-8 size-6 [animation-delay:-1.2s]"
          />
          <Sticker
            as="p"
            tone="white"
            rotate={-2}
            className="absolute -bottom-5 -left-32 whitespace-nowrap max-lg:hidden"
          >
            {draftText(draftCount)}
          </Sticker>
        </div>
      </div>
    </section>
  );
}
