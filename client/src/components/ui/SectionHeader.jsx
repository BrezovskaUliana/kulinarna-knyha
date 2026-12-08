import { Squiggle } from '../decor/Doodles.jsx';
import Icon from '../icons/Icon.jsx';
import { useReveal } from '../../hooks/useReveal.js';

const NUMBER_TONES = {
  lemon: 'bg-lemon',
  pink: 'bg-pink',
  lime: 'bg-lime',
  sky: 'bg-sky',
};

// Заголовок розділу: кружечок з номером «01», заголовок Unbounded з виділеним словом,
// під яким домальовується хвиляста риска, і рукописна підказка зі стрілкою.
// Заголовок складається з title, highlight і titleAfter (будь-яка частина може бути порожньою);
// пробіли між частинами компонент ставить сам. id потрапляє на заголовок — розділ посилається
// на нього через aria-labelledby. children — дії праворуч (на телефоні — під заголовком)
export default function SectionHeader({
  number,
  numberTone = 'lemon',
  title,
  highlight,
  titleAfter,
  squiggleTone = 'coral',
  note,
  id,
  headingLevel = 2,
  children,
  className = '',
}) {
  const revealRef = useReveal();
  const Heading = `h${headingLevel}`;
  const hasNumber = number !== undefined && number !== null;

  const main = (
    <div
      className={`grid items-center gap-x-5 max-sm:gap-x-3.5 ${hasNumber ? 'grid-cols-[auto_minmax(0,1fr)]' : ''} ${children ? 'gap-y-1.5' : 'gap-y-3'}`}
    >
      {hasNumber && (
        // Номер лише прикрашає: зміст розділу називає заголовок
        <span
          aria-hidden="true"
          className={`grid size-16 place-items-center rounded-full border-3 border-ink font-display text-[1.25rem] leading-none font-black shadow-sm -rotate-10 max-sm:size-[50px] max-sm:text-base ${note ? 'row-span-2' : ''} ${NUMBER_TONES[numberTone]}`}
        >
          {String(number).padStart(2, '0')}
        </span>
      )}
      <Heading id={id} className="page-title">
        {title}
        {title && highlight && ' '}
        {highlight && (
          <span className="relative isolate inline-block whitespace-nowrap max-sm:whitespace-normal">
            {highlight}
            <Squiggle tone={squiggleTone} />
          </span>
        )}
        {(title || highlight) && titleAfter && ' '}
        {titleAfter}
      </Heading>
      {note && (
        <p className="origin-left -rotate-[1.5deg] font-hand text-[clamp(1.4rem,2vw,1.8rem)] leading-[1.1] font-bold max-sm:text-[1.3rem]">
          {note}
          <Icon
            name="arrow"
            className="doodle ml-1.5 inline-block size-[0.8em] rotate-90 align-[-0.1em]"
          />
        </p>
      )}
    </div>
  );

  // Хук useReveal ставить клас появи на корінь: риска під словом домальовується, коли
  // заголовок доїхав до екрана
  return (
    <div
      ref={revealRef}
      className={`mb-[clamp(32px,4vw,52px)] ${children ? 'flex flex-wrap items-end justify-between gap-6' : ''} ${className}`}
    >
      {children ? (
        <>
          {main}
          <div className="min-w-0 max-sm:basis-full">{children}</div>
        </>
      ) : (
        main
      )}
    </div>
  );
}
