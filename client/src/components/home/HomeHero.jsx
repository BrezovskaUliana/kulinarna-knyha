import { useNavigate } from 'react-router';
import { formatNumber, pluralize } from '../../utils/format.js';
import { Sparkle, SquiggleArrow } from '../decor/Doodles.jsx';
import Icon from '../icons/Icon.jsx';
import Chip from '../ui/Chip.jsx';
import SearchForm from '../ui/SearchForm.jsx';
import HeroPolaroids from './HeroPolaroids.jsx';
import HeroTitle from './HeroTitle.jsx';
import SpinBadge from './SpinBadge.jsx';

// Слова, які часто шукають; кожне знаходить щонайменше один рецепт у базі
const QUICK_SEARCHES = ['сирники', 'картопля', 'тірамісу', 'яйця'];

// Адреса каталогу з пошуковим запитом (порожній запит — увесь каталог)
function catalogUrl(query) {
  return query ? `/recipes?q=${encodeURIComponent(query)}` : '/recipes';
}

// Надзаголовок: справжня кількість опублікованих рецептів, а поки вона невідома —
// нейтральний текст без числа
function eyebrowText(total) {
  if (!total) return 'Рецепти з точними грамами';
  const word = pluralize(total, ['рецепт', 'рецепти', 'рецептів']);
  return `${formatNumber(total, 0)} ${word} з точними грамами`;
}

// Перший екран: лимонний фон у клітинку заходить під липку шапку (від’ємний відступ угору
// дорівнює висоті шапки, і такий самий внутрішній відступ повертає вміст на місце).
// Ліворуч — заголовок, опис, пошук і швидкі запити, праворуч — колаж із трьох найкращих
// рецептів; до 1000 px колонки стають одна під одною. Унизу — смуга-скатертина
export default function HomeHero({ recipes, total, loading, error }) {
  const navigate = useNavigate();
  const failed = Boolean(error);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-(--header-h) overflow-x-clip bg-grid-lemon pt-(--header-h)"
    >
      <div className="page-container relative grid grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] items-center gap-8 pt-[18px] pb-[46px] max-lg:grid-cols-1 max-lg:pt-[26px] max-lg:pb-16 max-sm:gap-[18px] max-sm:pt-[22px] max-sm:pb-[52px]">
        <div>
          <p className="eyebrow">
            <Icon
              name="sparkle"
              className="size-[18px] shrink-0 animate-spin fill-coral stroke-ink stroke-[1.5px]"
            />
            {eyebrowText(loading || failed ? null : total)}
          </p>

          <HeroTitle id="hero-title" />

          <p className="max-w-[31em] text-[clamp(1.02rem,1.25vw,1.18rem)] leading-[1.55] text-ink-soft max-sm:text-base">
            Від борщу на свинячому бульйоні до тірамісу. У кожному рецепті калорії на порцію,
            перерахунок порцій і список покупок в один клік.
          </p>

          <SearchForm
            size="lg"
            className="mt-[30px] max-w-[610px] max-sm:mt-6"
            onSearch={(query) => navigate(catalogUrl(query))}
          />

          {/* На вузькому екрані підпис лишається лише для програм зчитування, як у макеті */}
          <div className="mt-[22px] flex flex-wrap items-center gap-2.5 max-sm:mt-[18px] max-sm:gap-2">
            <span className="mr-0.5 font-hand text-[1.5rem] leading-none font-bold max-sm:sr-only">
              Часто шукають:
            </span>
            {QUICK_SEARCHES.map((query) => (
              <Chip key={query} to={catalogUrl(query)}>
                {query}
              </Chip>
            ))}
          </div>
        </div>

        {/* Колаж декоративний: рецепти з нього є в розділі «Популярні» нижче.
            До 640 px поляроїди ширшають разом з екраном, тож висота колажу росте з ним:
            330 px при 375 px і до 431 px, коли колаж досягає 560 px завширшки. Під нижнім
            поляроїдом із підписом у два рядки лишається ~20 px, як при 375 px */}
        <div
          aria-hidden="true"
          className="group/art relative h-[600px] max-lg:mx-auto max-lg:h-[520px] max-lg:w-[min(100%,560px)] max-sm:mt-1.5 max-sm:h-[clamp(330px,159px_+_45.5vw,431px)]"
        >
          <HeroPolaroids recipes={failed ? [] : recipes} loading={loading} />

          <SpinBadge className="absolute -top-[26px] -right-7 z-8 size-[150px] drop-shadow-[5px_5px_0_var(--color-ink)] max-sm:-top-1.5 max-sm:right-0 max-sm:size-[104px] max-sm:drop-shadow-[3px_3px_0_var(--color-ink)]" />

          <Sparkle tone="white" className="absolute top-1 left-1/2 z-9 size-[34px]" />
          <Sparkle
            tone="pink"
            className="absolute top-[52%] -left-[4%] z-9 size-[26px] [animation-delay:-0.8s] max-sm:top-auto max-sm:right-[2%] max-sm:-bottom-1.5 max-sm:left-auto"
          />
          <Sparkle
            tone="sky"
            className="absolute bottom-[150px] left-[44%] z-9 size-[44px] [animation-delay:-1.6s] max-sm:-bottom-1 max-sm:left-[14%] max-sm:size-[34px]"
          />

          {/* Рукописна підказка зі стрілкою до пошуку; до 1000 px її немає */}
          <div className="pointer-events-none absolute bottom-[26px] -left-[118px] z-10 h-[130px] w-[340px] max-lg:hidden">
            <span className="absolute -top-[46px] left-[188px] -rotate-5 font-hand text-[1.65rem] leading-[0.95] font-bold whitespace-nowrap">
              шукай навіть
              <br />
              за інгредієнтом
            </span>
            <SquiggleArrow className="absolute bottom-0 left-0 h-[110px] w-[200px] text-ink" />
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="tablecloth" />
    </section>
  );
}
