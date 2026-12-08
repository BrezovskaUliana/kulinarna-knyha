// Колір заповнення за відсотком: майже все є — лайм, більша частина — лимон, решта — мандарин
function fillColor(percent) {
  if (percent >= 90) return 'text-lime';
  if (percent >= 60) return 'text-lemon';
  return 'text-tangerine';
}

// Шкала «скільки інгредієнтів уже є»: смугаста заливка, що виростає до свого відсотка,
// і число поруч. Для програм зчитування це role="meter" зі значенням від 0 до 100
export default function CoverageBar({ value, label = 'Є інгредієнтів', className = '' }) {
  const percent = Math.round(Math.min(100, Math.max(0, Number(value) || 0)));
  // Чорна межа на краю заливки потрібна, лише коли край видно всередині шкали
  const edge = percent > 0 && percent < 100 ? 'border-r-3 border-ink' : '';

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent} %`}
      className={`flex items-center gap-3 ${className}`}
    >
      <div className="relative h-[22px] min-w-0 flex-1 overflow-hidden rounded-full border-3 border-ink bg-white">
        <span
          style={{ '--p': `${percent}%` }}
          className={`stripes absolute inset-y-0 left-0 w-(--p) [animation:var(--animate-bar),var(--animate-stripes)] ${edge} ${fillColor(percent)}`}
        />
      </div>
      <span
        aria-hidden="true"
        className="min-w-[3.4em] text-right font-display text-[1.05rem] leading-none font-black"
      >
        {percent}%
      </span>
    </div>
  );
}
