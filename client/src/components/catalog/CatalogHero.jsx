import { Sparkle, Squiggle, SquiggleArrow, Steam } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import Tape from '../decor/Tape.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import Icon from '../icons/Icon.jsx';
import SearchForm from '../ui/SearchForm.jsx';
import { formatNumber, pluralize } from '../../utils/format.js';
import { RECIPE_FORMS } from './filters.js';

// Надзаголовок: скільки опублікованих рецептів і в скількох категоріях (лічильники з API),
// а поки категорії вантажаться — нейтральний текст без чисел
function eyebrowText(categories) {
  if (!categories?.length) return 'Рецепти з точними грамами';
  const total = categories.reduce((sum, category) => sum + category.recipeCount, 0);
  const count = categories.length;
  return `${formatNumber(total, 0)} ${pluralize(total, RECIPE_FORMS)} у ${count} ${pluralize(count, ['категорії', 'категоріях', 'категоріях'])}`;
}

// Колаж праворуч — лише прикраса: віяло карток-наліпок, тарілка з парою й наліпки-фільтри
// навколо. Картки без тексту нахилені сильніше, наліпки з текстом — не більше ніж на 2°.
// До 1000 px колажу немає: на телефоні перший екран — заголовок і пошук
function HeroCollage() {
  return (
    <div aria-hidden="true" className="relative h-[330px] max-lg:hidden">
      <div className="absolute top-12 right-[4%] h-[236px] w-[200px] rotate-[8deg] rounded-card border-3 border-ink bg-sky shadow-md" />
      <div className="absolute top-14 right-[42%] h-[222px] w-[190px] -rotate-[7deg] rounded-card border-3 border-ink bg-pink shadow-md" />

      <div className="absolute top-3 right-[19%] z-1 w-[236px] -rotate-2 animate-bob rounded-card border-3 border-ink bg-white p-3 shadow-lg">
        <Tape tone="lemon" className="-top-4 left-1/2 -translate-x-1/2 rotate-3" />
        <div className="relative grid aspect-[4/3] place-items-center rounded-tile border-3 border-ink bg-[radial-gradient(rgb(18_18_18/0.14)_1.5px,transparent_1.6px)] bg-size-[18px_18px]">
          <Steam className="absolute top-1 left-1/2 h-9 w-12 -translate-x-1/2 text-ink" />
          <span className="mt-5 grid size-[92px] place-items-center rounded-full border-3 border-ink bg-white shadow-sm">
            <CategoryIcon slug="osnovni-stravy" className="size-[62px]" />
          </span>
        </div>
        {/* Рядки «тексту» на картці — просто смужки */}
        <div className="mt-3 grid gap-2 px-1 pb-1">
          <span className="h-3.5 w-4/5 rounded-full bg-ink" />
          <span className="h-2.5 w-1/2 rounded-full bg-ink/25" />
        </div>
      </div>

      <Sticker tone="lemon" rotate={-2} className="absolute top-6 left-[2%] z-3">
        <Icon name="clock" className="size-[18px]" />
        до 30 хв
      </Sticker>
      <Sticker tone="lime" rotate={2} className="absolute top-[150px] right-0 z-3">
        Легко!
      </Sticker>
      <Sticker tone="pink" rotate={-1.5} className="absolute bottom-[54px] left-[8%] z-3">
        <Icon name="flame" className="size-[18px]" />
        до 450 ккал
      </Sticker>
      <Sticker tone="white" size="sm" rotate={1.5} className="absolute right-[14%] bottom-3 z-3">
        <Icon name="minus" className="size-4" />
        без цибулі
      </Sticker>

      <Sparkle tone="white" className="absolute top-0 left-[42%] z-4 size-8" />
      <Sparkle
        tone="pink"
        className="absolute right-[3%] bottom-[92px] z-4 size-6 [animation-delay:-0.8s]"
      />
      <Sparkle
        tone="sky"
        className="absolute bottom-1 left-[36%] z-4 size-9 [animation-delay:-1.6s]"
      />
    </div>
  );
}

// Заголовок під час пошуку: «Результати пошуку:» і запит на рожевій плашці. Шрифт менший, ніж
// у «Каталог рецептів», щоб запит на 20 знаків уміщався в рядок; довший переноситься в плашці
function SearchTitle({ id, query }) {
  return (
    <h1
      id={id}
      className="mt-5 text-[clamp(1.6rem,2.9vw,2.5rem)] leading-[1.12] tracking-[-0.04em] max-sm:text-[clamp(1.35rem,6.6vw,1.6rem)]"
    >
      <span className="block">Результати пошуку:</span>{' '}
      <span className="mt-[0.2em] inline-block max-w-full -rotate-1 rounded-[0.24em] border-3 border-ink bg-pink px-[0.26em] pt-[0.04em] pb-[0.12em] wrap-break-word shadow-[5px_5px_0_var(--color-ink)] max-sm:shadow-sm">
        «{query}»
      </span>
    </h1>
  );
}

// Перший екран каталогу: ліворуч заголовок, опис і пошук, праворуч колаж, унизу скатертина.
// key={query} створює форму пошуку заново після зміни запиту, тож у полі завжди те, що в адресі
export default function CatalogHero({ query, categories, onSearch }) {
  return (
    <section
      aria-labelledby="catalog-title"
      className="relative isolate -mt-(--header-h) overflow-x-clip bg-grid-lemon pt-(--header-h)"
    >
      <div className="page-container relative grid grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] items-center gap-10 pt-7 pb-14 max-lg:grid-cols-1 max-lg:pb-12 max-sm:pt-5 max-sm:pb-10">
        <div>
          <p className="eyebrow">
            <Icon
              name="sparkle"
              className="size-[18px] shrink-0 animate-spin fill-coral stroke-ink stroke-[1.5px]"
            />
            {eyebrowText(categories)}
          </p>

          {query ? (
            <SearchTitle id="catalog-title" query={query} />
          ) : (
            <h1 id="catalog-title" className="page-title mt-5 max-w-[15em]">
              Каталог{' '}
              <span className="relative isolate inline-block">
                рецептів
                <Squiggle tone="coral" />
              </span>
            </h1>
          )}

          <p className="mt-4 max-w-[33em] text-[clamp(1rem,1.25vw,1.15rem)] leading-[1.55] text-ink-soft">
            Обирай категорію, час і калорійність, додавай продукти, які мають бути в страві, і
            прибирай ті, яких не хочеш. Усе одразу оновлюється.
          </p>

          {/* Рукописна підказка над пошуком; стрілка повернута так, щоб вістря дивилося
              вниз ліворуч — на поле */}
          <div className="mt-4 flex max-w-[560px] items-end justify-end max-sm:hidden">
            <SquiggleArrow className="-mr-3 h-[50px] w-[92px] shrink-0 -rotate-[25deg]" />
            <p className="max-w-[10em] -rotate-1 font-hand text-[1.5rem] leading-[1.05] font-bold">
              шукай за назвою чи продуктом
            </p>
          </div>
          <SearchForm
            key={query}
            size="md"
            defaultValue={query}
            label="Пошук рецептів"
            onSearch={onSearch}
            className="mt-2 max-w-[560px] max-sm:mt-6"
          />
        </div>

        <HeroCollage />

        {/* До 1000 px замість колажу — іскорки праворуч від надзаголовка */}
        <Sparkle tone="white" className="absolute top-5 right-1 size-7 lg:hidden" />
        <Sparkle
          tone="pink"
          className="absolute top-3 right-12 size-4 [animation-delay:-1s] lg:hidden"
        />
      </div>

      <div aria-hidden="true" className="tablecloth" />
    </section>
  );
}
