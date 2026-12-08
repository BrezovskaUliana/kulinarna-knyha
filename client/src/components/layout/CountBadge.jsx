// Рожевий кружечок-лічильник біля пункту меню. Коли число змінюється, ключ змінюється теж:
// React створює кружечок заново, і анімація pop програється ще раз.
// Програма зчитування чує не саме число, а речення srText («, у чернетці 3 рецепти»)
export default function CountBadge({ count, srText, className = '' }) {
  if (count <= 0) return null;

  return (
    <>
      <span
        key={count}
        aria-hidden="true"
        className={`inline-grid h-6 min-w-6 animate-pop place-items-center rounded-full border-2 border-ink bg-pink px-1.5 font-display text-[0.72rem] leading-none font-extrabold text-ink ${className}`}
      >
        {count}
      </span>
      <span className="sr-only">{srText}</span>
    </>
  );
}
