// Каракулі дизайну: пара над стравою, іскорки, стрілка-закарлючка й хвиляста риска.
// Усі декоративні: приховані від програм зчитування й не перехоплюють клацання.
// Клас doodle — гачок для print.css: на папері каракулів немає

// Три цівки пари, що по черзі малюються й тануть; колір — колір тексту
export function Steam({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 90"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      className={`doodle pointer-events-none overflow-visible ${className}`}
    >
      <path
        pathLength="1"
        d="M30 86c-12-14 12-22 0-38S30 18 26 6"
        className="animate-steam [stroke-dasharray:1] [stroke-dashoffset:1]"
      />
      <path
        pathLength="1"
        d="M60 86c-12-14 12-22 0-38S60 18 56 6"
        className="animate-steam [stroke-dasharray:1] [stroke-dashoffset:1]"
        style={{ animationDelay: '0.5s' }}
      />
      <path
        pathLength="1"
        d="M90 86c-12-14 12-22 0-38S90 18 86 6"
        className="animate-steam [stroke-dasharray:1] [stroke-dashoffset:1]"
        style={{ animationDelay: '1s' }}
      />
    </svg>
  );
}

const SPARKLE_TONES = {
  pink: 'fill-pink',
  sky: 'fill-sky',
  lemon: 'fill-lemon',
  lime: 'fill-lime',
  white: 'fill-white',
};

// Чотирипроменева зірочка з чорним контуром, що мерехтить; розмір задає className
export function Sparkle({ tone = 'lemon', className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`doodle pointer-events-none animate-twinkle stroke-ink stroke-[1.6px] ${SPARKLE_TONES[tone]} ${className}`}
    >
      <path d="M12 1.6c.9 5.7 3.4 8.6 9.6 10.4-6.2 1.9-8.7 4.8-9.6 10.4-.9-5.6-3.4-8.5-9.6-10.4C8.6 10.2 11.1 7.3 12 1.6z" />
    </svg>
  );
}

// Стрілка-закарлючка біля підказки на першому екрані: сама себе малює, коли заголовок
// уже з'явився, а потім домальовує вістря
export function SquiggleArrow({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 110"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`doodle pointer-events-none ${className}`}
    >
      <path
        pathLength="1"
        d="M178 14c-6 22-26 36-50 34-18-2-20-22-6-22s14 26-8 40c-22 14-60 22-96 22"
        className="animate-draw [stroke-dasharray:1] [stroke-dashoffset:1]"
        style={{ animationDelay: '1.1s' }}
      />
      <path
        pathLength="1"
        d="M34 76l-16 12 18 9"
        className="animate-draw [stroke-dasharray:1] [stroke-dashoffset:1]"
        style={{ animationDelay: '2.3s', animationDuration: '0.35s' }}
      />
    </svg>
  );
}

const SQUIGGLE_TONES = {
  coral: 'stroke-coral',
  lemon: 'stroke-lemon',
  sky: 'stroke-sky',
  ink: 'stroke-ink',
};

// Хвиляста риска під виділеним словом заголовка. Слово обгортають у
// <span className="relative isolate inline-block">: риска лягає під текст і домальовується,
// коли блок із хуком useReveal з'являється на екрані
export function Squiggle({ tone = 'coral', className = '' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      className={`doodle pointer-events-none absolute -bottom-[0.2em] -left-[2%] -z-1 h-[0.4em] w-[104%] overflow-visible ${className}`}
    >
      <path
        pathLength="1"
        d="M4 14c20-10 34 8 54 0s34-10 54 0 34 8 54 0 34-10 54 0 34 8 52-2"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        className={`draw-on-reveal ${SQUIGGLE_TONES[tone]}`}
      />
    </svg>
  );
}
