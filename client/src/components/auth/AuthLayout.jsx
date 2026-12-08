import { Link, Navigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { Sparkle } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import Tape from '../decor/Tape.jsx';
import Spinner from '../ui/Spinner.jsx';
import AuthDoodles from './AuthDoodles.jsx';
import { useNextPath } from './nextPath.js';

// Чим відрізняються сторінки входу й реєстрації: тло смуги (блакитне в горошок і рожеве
// в клітинку), кольори скотчу, зірочок і наліпки, посилання на сусідню сторінку
const VARIANTS = {
  login: {
    band: 'bg-dots-sky',
    plateTape: 'sky',
    cardTape: 'lemon',
    sparkles: ['pink', 'white'],
    sticker: { tone: 'pink', rotate: -6, text: 'Смачного!' },
    question: 'Ще немає акаунта?',
    link: { to: '/register', label: 'Зареєструватися', underline: 'decoration-sky' },
  },
  register: {
    band: 'bg-grid-pink',
    plateTape: 'pink',
    cardTape: 'lime',
    sparkles: ['sky', 'lemon'],
    sticker: { tone: 'lime', rotate: 6, text: '+1 кухар' },
    question: 'Вже маєте акаунт?',
    link: { to: '/login', label: 'Увійти', underline: 'decoration-pink' },
  },
};

// Спільний каркас входу й реєстрації: кольорова смуга під липкою шапкою, не нижча за вікно, тож картка
// посередині. Картка пряма (з нахиленими полями незручно), нахилена лише плашка з h1; посилання на сусідню
// сторінку зберігає ?next. Поки з’ясовуємо, чи користувач увійшов, — індикатор; хто вже увійшов, іде на безпечну адресу next
export default function AuthLayout({ variant, titleId, title, note, intro, children }) {
  const { user, loading } = useAuth();
  const next = useNextPath();
  const config = VARIANTS[variant];

  if (user) return <Navigate to={next} replace />;

  const switchTo =
    next === '/' ? config.link.to : `${config.link.to}?next=${encodeURIComponent(next)}`;

  return (
    <div
      className={`relative isolate -mt-(--header-h) -mb-16 overflow-x-clip border-b-3 border-ink pt-(--header-h) md:-mb-24 print:mb-0 ${config.band}`}
    >
      <div className="page-container flex min-h-[calc(100dvh-var(--header-h))] items-center justify-center py-[clamp(48px,6vw,88px)]">
        <div className="relative w-full max-w-[500px]">
          <AuthDoodles variant={variant} />

          <div className="relative rounded-card border-3 border-ink bg-paper px-[clamp(20px,4vw,40px)] pb-9 shadow-lg lg:shadow-xl">
            <Tape tone={config.cardTape} className="-bottom-4 left-[14%] -rotate-[4deg]" />
            <Sparkle
              tone={config.sparkles[0]}
              className="absolute top-[30%] -right-4 z-9 size-8 max-sm:-right-2.5 max-sm:size-6"
            />
            <Sparkle
              tone={config.sparkles[1]}
              className="absolute bottom-[24%] -left-4 z-9 size-7 [animation-delay:-1.2s] max-sm:-left-2.5 max-sm:size-5"
            />

            {/* Плашка «друкується» на картку: тема вимикає це при зменшеному русі */}
            <h1
              id={titleId}
              style={{ '--tilt': '-2deg' }}
              className="tilt relative -mt-[0.62em] w-fit animate-stamp rounded-[0.24em] border-3 border-ink bg-lemon px-[0.3em] pt-[0.08em] pb-[0.16em] font-display text-[clamp(1.75rem,9.6vw,3.25rem)] leading-none font-black tracking-[-0.045em] shadow-[6px_6px_0_var(--color-ink)] [animation-delay:0.15s] max-sm:shadow-[4px_4px_0_var(--color-ink)]"
            >
              {title}
              <Tape
                tone={config.plateTape}
                className="-top-3 -left-7 h-7 w-[84px] -rotate-[30deg] max-sm:-left-5 max-sm:h-6 max-sm:w-16"
              />
            </h1>

            <p
              style={{ '--tilt': '-1deg' }}
              className="tilt mt-5 font-hand text-[clamp(1.55rem,2.4vw,1.8rem)] leading-[1.05] font-bold text-ink"
            >
              {note}
            </p>
            <p className="mt-2 text-ink-soft">{intro}</p>

            {loading ? (
              <div className="grid min-h-72 place-items-center">
                <Spinner size="lg" label="Перевіряємо вхід…" />
              </div>
            ) : (
              <>
                {children}
                <p className="mt-7 flex flex-wrap items-center justify-center gap-x-2 border-t-3 border-dashed border-ink pt-4 text-center">
                  {config.question}
                  <Link
                    to={switchTo}
                    className={`inline-flex min-h-11 items-center rounded-full px-2 font-display font-bold text-ink underline decoration-3 underline-offset-[0.3em] transition-colors hover:bg-lemon hover:no-underline ${config.link.underline}`}
                  >
                    {config.link.label}
                  </Link>
                </p>
              </>
            )}

            <Sticker
              aria-hidden="true"
              tone={config.sticker.tone}
              rotate={config.sticker.rotate}
              size="lg"
              className="absolute -right-3 -bottom-6 z-7 max-sm:-right-1.5 max-sm:text-[0.95rem]"
            >
              {config.sticker.text}
            </Sticker>
          </div>
        </div>
      </div>
    </div>
  );
}
