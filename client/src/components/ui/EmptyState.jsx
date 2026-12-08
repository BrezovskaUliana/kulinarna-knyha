import { Sparkle } from '../decor/Doodles.jsx';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';

const TONES = {
  lemon: 'bg-lemon',
  pink: 'bg-pink',
  lime: 'bg-lime',
  sky: 'bg-sky',
  tangerine: 'bg-tangerine',
  lilac: 'bg-lilac',
  mint: 'bg-mint',
  apricot: 'bg-apricot',
};

// Порожній стан: біла картка-наліпка зі скотчем, малюнок у кольоровому кружечку, заголовок,
// пояснення, рукописна підказка й дія (кнопку передає сторінка). `doodle` — власний малюнок,
// інакше іконка `icon` з набору Icon; `tone` — колір кружечка. Картка нахилена на −1°, тож
// рукописна підказка — ще на −1°: разом не більше 2°
export default function EmptyState({
  icon = 'chef',
  doodle,
  title,
  text,
  note,
  action,
  tone = 'lemon',
  headingLevel = 2,
  className = '',
}) {
  const Heading = `h${headingLevel}`;

  return (
    <div
      style={{ '--tilt': '-1deg' }}
      className={`tilt relative mx-auto flex max-w-xl flex-col items-center rounded-card border-3 border-ink bg-white px-6 pt-12 pb-10 text-center shadow-md sm:px-10 ${className}`}
    >
      <Tape tone="sky" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
      <div aria-hidden="true" className="relative">
        <div
          className={`grid size-24 -rotate-6 place-items-center rounded-full border-3 border-ink shadow-sm ${TONES[tone]}`}
        >
          {doodle ?? <Icon name={icon} className="size-12" />}
        </div>
        <Sparkle tone="pink" className="absolute -top-2 -right-5 size-7" />
      </div>
      <Heading className="mt-6 text-[1.6rem] max-sm:text-[1.35rem]">{title}</Heading>
      {text && <p className="mt-2 max-w-md text-ink-soft">{text}</p>}
      {note && (
        <p className="mt-4 flex -rotate-1 items-center gap-2 font-hand text-[1.5rem] leading-[1.1] font-bold">
          <Sparkle tone="lemon" className="size-5 shrink-0" />
          {note}
        </p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
