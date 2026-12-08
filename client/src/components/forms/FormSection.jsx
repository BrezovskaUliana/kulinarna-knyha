const NUMBER_TONES = {
  lemon: 'bg-lemon',
  pink: 'bg-pink',
  lime: 'bg-lime',
  sky: 'bg-sky',
};

// Кольори номерів рядків (інгредієнтів і кроків) за порядком, як у карток рецептів
export const ROW_TONES = [
  'bg-lemon',
  'bg-lime',
  'bg-sky',
  'bg-pink',
  'bg-tangerine',
  'bg-lilac',
  'bg-mint',
  'bg-apricot',
];

// Розділ форми рецепта: біла картка з товстим контуром і тінню, кружечок з номером «01»,
// заголовок і рукописна підказка. Номер лише прикрашає: розділ називає заголовок
// (aria-labelledby). decor — скотч чи інша прикраса на картці
export default function FormSection({ id, number, tone, title, hint, decor, children }) {
  return (
    <section
      aria-labelledby={id}
      className="relative rounded-card border-3 border-ink bg-white p-[clamp(20px,2.6vw,34px)] shadow-md"
    >
      {decor}
      <div className="mb-7 flex items-center gap-4 max-sm:mb-6 max-sm:gap-3">
        <span
          aria-hidden="true"
          className={`grid size-14 shrink-0 -rotate-6 place-items-center rounded-full border-3 border-ink font-display text-lg leading-none font-black shadow-sm max-sm:size-12 max-sm:text-base ${NUMBER_TONES[tone]}`}
        >
          {String(number).padStart(2, '0')}
        </span>
        <div className="min-w-0">
          <h2 id={id} className="text-[clamp(1.4rem,2.3vw,1.85rem)] leading-tight">
            {title}
          </h2>
          {hint && (
            <p className="mt-1 origin-left -rotate-1 font-hand text-[1.4rem] leading-[1.05] font-bold text-ink-soft max-sm:text-[1.25rem]">
              {hint}
            </p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}
