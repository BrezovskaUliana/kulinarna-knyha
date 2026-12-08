import Icon from '../icons/Icon.jsx';
import CoverageBar from '../ui/CoverageBar.jsx';
import { pluralize } from '../../utils/format.js';

// Скільки відсутніх продуктів показуємо наліпками; решту рахуємо як «ще N»
const SHOWN_MISSING = 4;

// Наліпка в рядку «бракує:»; тло й вид контуру кожна наліпка задає сама
const CHIP =
  'inline-block rounded-full border-2 border-ink px-[0.6em] py-[0.16em] text-[0.85rem] leading-[1.3] font-bold';

// Шматочки опису збігу, спільні для картки результату й рядка «Найкращий збіг».
// match — один елемент відповіді «що приготувати»: { recipe, coverage, matched, missing }

// «є 2 з 3 інгредієнтів»; шрифт задає обгортка, у яку це вставляють
export function HaveCount({ match }) {
  const total = match.matched.length + match.missing.length;

  return (
    <>
      є{' '}
      <b className="font-extrabold text-ink">
        {match.matched.length} з {total}
      </b>{' '}
      {pluralize(total, ['інгредієнта', 'інгредієнтів', 'інгредієнтів'])}
    </>
  );
}

// Шкала збігу. Таких шкал на сторінці багато, тож кожна в назві згадує свою страву
export function MatchBar({ match, className }) {
  return (
    <CoverageBar
      value={match.coverage * 100}
      label={`Є інгредієнтів для «${match.recipe.title}»`}
      className={className}
    />
  );
}

// Чого бракує: пунктирні наліпки, а понад чотири — «ще N» (повний перелік чують програми
// зчитування). chipTone — тло наліпок: на кольоровій картці біле, на білому рядку лимонне
export function MissingProducts({ missing, chipTone = 'bg-white', className = '' }) {
  const shown = missing.slice(0, SHOWN_MISSING);
  const hidden = missing.slice(SHOWN_MISSING);

  return (
    <p className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      <span className="mr-0.5 font-hand text-[1.3rem] leading-none font-bold">бракує:</span>
      {shown.map((item) => (
        <span key={item.id} className={`${CHIP} border-dashed text-ink ${chipTone}`}>
          {item.name}
        </span>
      ))}
      {hidden.length > 0 && (
        <span className={`${CHIP} bg-ink text-lemon`}>
          ще {hidden.length}
          <span className="sr-only">: {hidden.map((item) => item.name).join(', ')}</span>
        </span>
      )}
    </p>
  );
}

// Лаймова позначка: удома є все, що потрібно для страви
export function ReadyBadge({ className = '' }) {
  return (
    <p
      className={`inline-flex items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-lime px-[0.7em] py-[0.3em] font-display text-[0.82rem] leading-[1.2] font-extrabold ${className}`}
    >
      <Icon name="check" className="size-4 shrink-0" />
      Все є, до плити!
    </p>
  );
}

// Печатка «ВСЕ Є!» лише прикрашає: те саме вже каже лаймова позначка. Розмір і місце печатки
// задає className
export function ReadyStamp({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      style={{ animationDelay: '0.4s' }}
      className={`pointer-events-none grid shrink-0 -rotate-12 animate-stamp place-items-center rounded-full border-3 border-ink bg-pink text-center font-display leading-none font-black shadow-[3px_3px_0_var(--color-ink)] ${className}`}
    >
      ВСЕ
      <br />
      Є!
    </span>
  );
}

// Нижня частина картки результату: скільки продуктів уже є, шкала збігу й чого бракує.
// Коли є все — лаймова позначка й печатка «ВСЕ Є!»
export default function MatchDetails({ match }) {
  return (
    <div className="grid gap-2.5">
      <p className="text-[0.92rem] leading-[1.3] font-semibold text-ink-soft">
        <HaveCount match={match} />
      </p>
      <MatchBar match={match} />

      {match.missing.length > 0 ? (
        <MissingProducts missing={match.missing} />
      ) : (
        <div className="flex items-center justify-between gap-2">
          <ReadyBadge />
          <ReadyStamp className="-my-2 size-16 text-[0.74rem]" />
        </div>
      )}
    </div>
  );
}
