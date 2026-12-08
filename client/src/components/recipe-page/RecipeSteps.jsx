import { useReveal } from '../../hooks/useReveal.js';
import { BLOCK_TITLE, STEPS_ROW } from './recipeLayout.js';

// Кольори карток кроків по черзі, як у картках рецептів
const FILLS = [
  'bg-lemon',
  'bg-sky',
  'bg-lime',
  'bg-pink',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];
// Нахил карток не більше 1° в кожен бік
const TILTS = ['-1deg', '1deg', '-0.8deg', '0.8deg', '-0.6deg', '1deg', '-1deg', '0.6deg'];

// Стрілка-каракуля до наступного кроку. Від 640 px вона праворуч від картки й ховається
// в останній картці ряду (у ряду три картки від 1240 px і дві — вужче), на телефоні — під
// карткою й дивиться вниз
function arrowClass(index) {
  const lastInRow = `${index % 3 === 2 ? 'xl:hidden' : ''} ${index % 2 === 1 ? 'sm:max-xl:hidden' : ''}`;
  return `doodle pointer-events-none absolute top-[38%] -right-[54px] h-10 w-[52px] overflow-visible max-sm:top-auto max-sm:right-auto max-sm:-bottom-[50px] max-sm:left-1/2 max-sm:h-9 max-sm:w-11 max-sm:-translate-x-1/2 max-sm:rotate-90 ${lastInRow}`;
}

// Картка кроку: номер у білому кружечку наїжджає на лівий верхній кут, текст переноситься
// повністю. Картки з’являються під час прокрутки «драбинкою»
function StepCard({ text, index, last }) {
  const revealRef = useReveal();

  return (
    <li
      ref={revealRef}
      style={{ '--tilt': TILTS[index % TILTS.length], '--d': Math.min(index, 5) }}
      className={`tilt relative rounded-[24px] border-3 border-ink px-6 pt-[52px] pb-6 shadow-md [transition:rotate_.4s_var(--ease-spring),translate_.3s_var(--ease-spring)] hover:-translate-y-1 hover:rotate-0 max-sm:px-[18px] max-sm:pt-[46px] max-sm:pb-5 ${FILLS[index % FILLS.length]}`}
    >
      <span
        aria-hidden="true"
        className="absolute -top-[30px] left-5 grid size-[62px] -rotate-10 place-items-center rounded-full border-3 border-ink bg-white font-display text-[1.7rem] leading-none font-black shadow-sm print:static print:mb-3"
      >
        {index + 1}
      </span>
      <p className="text-[1.02rem] leading-[1.58] break-words">
        <span className="sr-only">Крок {index + 1}. </span>
        {text}
      </p>
      {!last && (
        <svg
          aria-hidden="true"
          viewBox="0 0 52 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={arrowClass(index)}
        >
          <path d="M3 26C12 12 27 9 44 18" />
          <path d="M35 9l10 9-11 6" />
        </svg>
      )}
    </li>
  );
}

// «Як готувати»: усі кроки рецепта кольоровими картками-наліпками, три в ряд від 1240 px,
// дві від 640 px і одна на телефоні
export default function RecipeSteps({ steps }) {
  return (
    <section
      aria-labelledby="steps-title"
      className={`${STEPS_ROW} border-t-3 border-dashed border-ink pt-[38px]`}
    >
      <h2 id="steps-title" className={`mb-11 ${BLOCK_TITLE} max-sm:mb-10`}>
        Як готувати
      </h2>
      <ol className="grid grid-cols-3 gap-14 max-xl:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-[54px]">
        {steps.map((step, index) => (
          <StepCard
            key={step.position}
            text={step.text}
            index={index}
            last={index === steps.length - 1}
          />
        ))}
      </ol>
    </section>
  );
}
