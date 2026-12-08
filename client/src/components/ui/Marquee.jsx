import { Link } from 'react-router';
import Icon from '../icons/Icon.jsx';

// Чорна стрічка з лимонним текстом або лаймова з чорним; рамка фокусу на чорній — лимонна
const TONES = {
  ink: {
    strip: 'bg-ink text-lemon [--focus-ring:var(--color-lemon)]',
    sparkle: 'fill-current',
  },
  lime: {
    strip: 'bg-lime text-ink',
    sparkle: 'fill-pink stroke-ink stroke-[1.6px]',
  },
};

// Один набір пунктів; hidden — копія для безшовної петлі: її не чують програми зчитування,
// а посилання в ній не отримують фокус із клавіатури
function MarqueeList({ items, sparkle, label, hidden = false }) {
  return (
    <ul
      aria-label={hidden ? undefined : label}
      aria-hidden={hidden || undefined}
      className="flex shrink-0"
    >
      {items.map((item) => (
        <li
          key={item.key}
          className="flex items-center gap-7 pr-7 font-display text-[1.45rem] leading-none font-extrabold tracking-[0.01em] whitespace-nowrap uppercase max-sm:gap-[18px] max-sm:pr-[18px] max-sm:text-[1.05rem]"
        >
          {/* Вертикальні відступи тексту дають посиланню висоту не менше 44px; рамка фокусу всередині
              посилання, щоб її не обрізав overflow стрічки */}
          {item.to ? (
            <Link
              to={item.to}
              tabIndex={hidden ? -1 : undefined}
              className="py-3 decoration-[3px] underline-offset-[0.18em] hover:underline focus-visible:outline-offset-[-3px] max-sm:py-3.5"
            >
              {item.label}
            </Link>
          ) : (
            <span className="py-3 max-sm:py-3.5">{item.label}</span>
          )}
          <Icon name="sparkle" className={`size-[26px] shrink-0 max-sm:size-[18px] ${sparkle}`} />
        </li>
      ))}
    </ul>
  );
}

// Фокус пішов зі стрічки: доріжка знову рушає з початку петлі, тож прокрутку, якою браузер
// показував посилання у фокусі, скидаємо, інакше під кінець петлі пункти закінчаться
function resetScroll(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.scrollLeft = 0;
}

// Біжучий рядок на всю ширину: назви рецептів чи категорій, розділені зірочками.
// Пункти повторено двічі, і доріжка зсувається на половину своєї довжини — петля без шва;
// кожен набір має бути ширшим за стрічку. Під курсором чи з фокусом від миші стрічка стоїть.
// Коли фокус із клавіатури всередині, доріжка повертається на початок і не рухається: кожне
// посилання на своєму місці, і браузер прокручує стрічку до того, що у фокусі. Відступ прокрутки
// не дає поставити посилання під обрізаний край стрічки, ширшої за екран.
// Місце й нахил стрічки задає той, хто її ставить
export default function Marquee({ items, tone = 'ink', reverse = false, label, className = '' }) {
  const { strip, sparkle } = TONES[tone];

  return (
    <div
      onBlur={resetScroll}
      className={`group scroll-px-[calc(5%+var(--pad))] overflow-hidden border-y-3 border-ink py-1 max-sm:py-0 ${strip} ${className}`}
    >
      {/* Коли доріжка стоїть (користувач просить менше руху — глобальне правило теми — або фокус
          із клавіатури всередині), перший пункт відсунуто від краю, щоб його не обрізало, навіть
          коли стрічка ширша за екран */}
      <div
        style={reverse ? { animationDirection: 'reverse', animationDuration: '54s' } : undefined}
        className="flex w-max animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] group-has-focus-visible:animate-none group-has-focus-visible:ps-[calc(5%+var(--pad))] motion-reduce:ps-[calc(5%+var(--pad))]"
      >
        <MarqueeList items={items} sparkle={sparkle} label={label} />
        <MarqueeList items={items} sparkle={sparkle} hidden />
      </div>
    </div>
  );
}
