import { useNavigate } from 'react-router';
import { Sparkle, Squiggle, SquiggleArrow, Steam } from '../components/decor/Doodles.jsx';
import Sticker from '../components/decor/Sticker.jsx';
import Tape from '../components/decor/Tape.jsx';
import CategoryIcon from '../components/icons/CategoryIcon.jsx';
import Button from '../components/ui/Button.jsx';
import SearchForm from '../components/ui/SearchForm.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useReveal } from '../hooks/useReveal.js';

// Четвірки «404»: суцільна чорна заливка й рожева тінь зі зсувом. Обведений контур літер
// в Unbounded Variable показує накладки всередині гліфів, тому замість нього тінь
const DIGIT = 'animate-word text-shadow-[0.045em_0.045em_0_var(--color-pink)]';

// Сторінка 404: велике «404», де нуль — наліпка-тарілка з виделкою й ножем, і лимонна картка
// з заголовком, рукописною підказкою, пошуком рецепта й шляхами назад.
// Дві колонки на CSS Grid (на вужчих екранах — одна під одною), рядок «404» і кнопки — на flexbox.
// Картка нахилена на −1°, тож надзаголовок і підказка в ній — лише на −1° (разом −2°)
export default function NotFoundPage() {
  useDocumentTitle('Сторінку не знайдено');
  const navigate = useNavigate();
  const revealRef = useReveal();

  function handleSearch(query) {
    navigate(query ? `/recipes?q=${encodeURIComponent(query)}` : '/recipes');
  }

  return (
    <div className="page-container py-[clamp(40px,6vw,88px)]">
      <div className="grid grid-cols-1 items-center gap-[clamp(40px,5vw,72px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:grid-cols-2">
        {/* Лише прикраса: зміст сторінки називає заголовок h1. Рядок «404» завширшки 2,7em,
            тож розмір шрифту береться від ширини екрана — 28vw в одну колонку й 14,5vw у дві —
            і рядок завжди вміщається у свою колонку. Відступи й прикраси всередині теж в em */}
        <div aria-hidden="true" className="flex justify-center select-none">
          <div className="relative flex items-center pt-[0.36em] font-display text-[clamp(5rem,28vw,12rem)] leading-none font-black text-ink lg:text-[clamp(8rem,14.5vw,13.5rem)]">
            <span className={DIGIT} style={{ animationDelay: '0.05s' }}>
              4
            </span>

            {/* Нуль — тарілка: вилітає разом із цифрами, гойдається, над нею пара,
                під курсором тарілка разом зі скотчем похитується */}
            <span
              className="mx-[0.02em] -rotate-6 animate-word"
              style={{ animationDelay: '0.15s' }}
            >
              <span className="relative block animate-bob">
                <Steam className="absolute bottom-[95%] left-1/2 h-[0.345em] w-[0.46em] -translate-x-1/2" />
                <span className="relative block hover:animate-wobble">
                  <span className="grid size-[0.86em] place-items-center rounded-full border-3 border-ink bg-white shadow-md">
                    <CategoryIcon slug="osnovni-stravy" className="size-[72%]" />
                  </span>
                  {/* Розмір скотчу в em, щоб він ріс разом із тарілкою */}
                  <Tape
                    tone="sky"
                    className="top-[0.06em] -left-[0.06em] h-[0.11em] w-[0.36em] -rotate-[40deg]"
                  />
                </span>
              </span>
            </span>

            <span className={DIGIT} style={{ animationDelay: '0.25s' }}>
              4
            </span>

            {/* Зірочки сидять у порожніх кутах першої четвірки: над скосом і під перекладиною */}
            <Sparkle tone="pink" className="absolute top-[0.36em] left-[0.02em] size-[0.2em]" />
            <Sparkle
              tone="sky"
              className="absolute bottom-[0.05em] left-[0.2em] size-[0.14em] [animation-delay:-1.2s]"
            />
            {/* Наліпка має власний розмір шрифту, тож її місце в em «404» задає обгортка;
                flex прибирає рядок висотою 1em, що інакше зсунув би наліпку вниз */}
            <span className="absolute top-[0.3em] -right-[0.12em] flex">
              <Sticker
                tone="lime"
                rotate={12}
                size="lg"
                className="text-[clamp(0.85rem,0.085em,1.15rem)]!"
              >
                упс!
              </Sticker>
            </span>
          </div>
        </div>

        <div
          ref={revealRef}
          style={{ '--tilt': '-1deg' }}
          className="tilt relative mx-auto w-full max-w-[620px] rounded-card border-3 border-ink bg-lemon p-[clamp(24px,3.4vw,44px)] pt-[clamp(36px,4vw,52px)] shadow-md sm:shadow-lg lg:max-w-none"
        >
          <Tape tone="pink" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
          <p className="eyebrow -rotate-1">
            <Sparkle tone="pink" className="size-4" />
            Помилка 404
          </p>
          <h1 className="page-title mt-5">
            Сторінку{' '}
            <span className="relative isolate inline-block whitespace-nowrap">
              не знайдено
              <Squiggle tone="coral" />
            </span>
          </h1>
          <p className="mt-4 max-w-[34em] text-[clamp(1rem,1.25vw,1.12rem)] text-ink-soft">
            Можливо, рецепт перейменували або посилання загубилося десь між каструлями. Знайдіть
            страву за назвою — або поверніться на кухню й почніть спочатку.
          </p>

          {/* Рукописна підказка праворуч; стрілка повернута на 25°, щоб вістря дивилося
              вниз ліворуч — на поле пошуку під нею */}
          <div className="mt-6 flex items-end justify-end">
            <SquiggleArrow className="-mr-3 h-[54px] w-[98px] shrink-0 -rotate-[25deg] sm:h-[62px] sm:w-[112px]" />
            <p className="max-w-[7.2em] -rotate-1 font-hand text-[clamp(1.35rem,2vw,1.65rem)] leading-[1.05] font-bold">
              схоже, цю сторінку хтось уже з’їв
            </p>
          </div>
          {/* Коротка підказка в полі: на телефоні довша обрізалася б */}
          <SearchForm
            size="md"
            label="Пошук рецептів"
            placeholder="Наприклад, борщ"
            onSearch={handleSearch}
            className="mt-3"
          />

          {/* Лимонна заливка прозорої кнопки під курсором зливалася б із карткою,
              тому «До каталогу» — біла кнопка з тінню. Ковпак намальований у квадраті 48,
              і в кнопці його лінія тонша за інші іконки, тож товщину піднято до 5 */}
          <div className="mt-7 flex flex-wrap gap-3">
            <Button
              variant="primary"
              to="/"
              icon="chef"
              className="max-sm:flex-1 [&_svg]:stroke-[5]"
            >
              На головну
            </Button>
            <Button to="/recipes" iconAfter="arrow" className="max-sm:flex-1">
              До каталогу
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
