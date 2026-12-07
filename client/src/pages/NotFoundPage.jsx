import { useNavigate } from 'react-router';
import { BookOpen, House, Search, UtensilsCrossed } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import TextField from '../components/ui/TextField.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

// Сторінка 404: велике «404», де нуль — тарілка з приборами, пошук рецепта й шляхи назад.
// Дві колонки на CSS Grid, рядки з полем і кнопками — на flexbox
export default function NotFoundPage() {
  useDocumentTitle('Сторінку не знайдено');
  const navigate = useNavigate();

  function handleSearch(event) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    navigate(query ? `/recipes?q=${encodeURIComponent(query)}` : '/recipes');
  }

  return (
    <div className="page-container overflow-x-clip py-12 md:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div aria-hidden="true" className="relative isolate flex justify-center select-none">
          <div className="absolute inset-[-12%] -z-10 rounded-full bg-[radial-gradient(closest-side,var(--color-saffron-soft),transparent)]" />
          <div className="flex items-center font-display text-[clamp(7rem,22vw,13rem)] leading-none font-semibold text-primary lining-nums lg:text-[clamp(8rem,15vw,13rem)]">
            <span>4</span>
            <span className="mx-[0.04em] grid aspect-square w-[0.82em] place-items-center rounded-full bg-surface shadow-lift ring-[0.05em] ring-paper-deep">
              <span className="grid size-[74%] place-items-center rounded-full ring-1 ring-line">
                <UtensilsCrossed className="size-[42%] text-primary-strong" strokeWidth={1.25} />
              </span>
            </span>
            <span>4</span>
          </div>
        </div>

        <div>
          <p className="eyebrow text-primary-strong">Помилка 404 · сторінку не знайдено</p>
          <h1 className="page-title mt-4">
            Цієї сторінки <em className="font-medium text-primary-strong">немає</em> в нашому меню
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
            Можливо, рецепт перейменували або посилання загубилося десь між каструлями. Знайдіть
            страву за назвою — або поверніться на кухню й почніть спочатку.
          </p>

          <form
            role="search"
            aria-label="Пошук рецептів"
            onSubmit={handleSearch}
            className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-end"
          >
            <TextField
              name="q"
              type="search"
              label="Пошукати рецепт"
              placeholder="Наприклад, борщ або сирники"
              autoComplete="off"
              className="flex-1"
            />
            <Button type="submit">
              <Search className="size-4" />
              Шукати
            </Button>
          </form>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-8">
            <Button to="/" variant="secondary">
              <House className="size-4" />
              На головну
            </Button>
            <Button to="/recipes" variant="ghost">
              <BookOpen className="size-4" />
              До каталогу
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
