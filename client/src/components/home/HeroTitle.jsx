// Слово заголовка вилітає знизу; index задає чергу: кожне наступне стартує на 0,08 с пізніше.
// Якщо користувач просить менше руху, тема робить анімацію миттєвою — слова просто стоять
function Word({ index, children }) {
  return (
    <span
      className="inline-block animate-word"
      style={{ animationDelay: `${0.1 + index * 0.08}s` }}
    >
      {children}
    </span>
  );
}

// Три рисочки «шкварчання» над рожевою плашкою; суто декоративні
function SizzleMarks() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      className="doodle pointer-events-none absolute -top-[0.5em] -right-[0.62em] size-[0.7em] animate-sizzle text-ink"
    >
      <path d="M6 30L16 20M18 34l4-14M26 26l10-4" />
    </svg>
  );
}

// Головний заголовок сторінки (єдиний h1): три рядки, останнє слово — на рожевій плашці.
// Плашка нахилена на 2° (текст, який читають, не нахиляємо сильніше) і хитається під курсором.
// Похитування стоїть на внутрішньому елементі: якби воно замінило анімацію вильоту на тому
// самому елементі, після відведення курсора слово вилітало б ще раз.
// Пробіли між рядками потрібні програмам зчитування: без них «так,щоб» злиплися б
export default function HeroTitle({ id }) {
  return (
    <h1
      id={id}
      className="mt-[22px] mb-6 font-display text-[clamp(2.3rem,5.5vw,5rem)] leading-[1.02] font-black tracking-[-0.045em] max-sm:my-[18px] max-sm:text-[clamp(2rem,10.4vw,2.7rem)] max-sm:tracking-[-0.05em]"
    >
      <span className="block">
        <Word index={0}>Готуй</Word> <Word index={1}>так,</Word>
      </span>{' '}
      <span className="block">
        <Word index={2}>щоб</Word> <Word index={3}>аж</Word>
      </span>{' '}
      <span className="block">
        <Word index={4}>
          <span className="relative mt-[0.1em] inline-block -rotate-2 rounded-[0.22em] border-4 border-ink bg-pink pt-[0.02em] pr-[0.22em] pb-[0.12em] pl-[0.2em] shadow-[7px_7px_0_var(--color-ink)] hover:animate-wobble max-sm:border-3 max-sm:shadow-[5px_5px_0_var(--color-ink)]">
            шкварчало!
            <SizzleMarks />
          </span>
        </Word>
      </span>
    </h1>
  );
}
