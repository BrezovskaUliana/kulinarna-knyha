// Повзунок на звичайному <input type="range"> заввишки 44px. Chrome/Safari і Firefox малюють
// доріжку й кружечок різними псевдоелементами, тому стилі продубльовано для ::-webkit-* і
// ::-moz-*. Заливку задає градієнт у змінній --track
const RANGE = [
  'h-11 w-full cursor-pointer appearance-none rounded-full bg-transparent',
  '[&::-webkit-slider-runnable-track]:h-3.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:[background:var(--track)] [&::-webkit-slider-runnable-track]:[box-shadow:inset_0_0_0_2.5px_var(--color-ink)]',
  '[&::-moz-range-track]:h-3.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:[background:var(--track)] [&::-moz-range-track]:[box-shadow:inset_0_0_0_2.5px_var(--color-ink)]',
  // Кружечок 28px на доріжці 14px: у Chrome його треба підняти на половину різниці
  '[&::-webkit-slider-thumb]:-mt-[7px] [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:[border:3px_solid_var(--color-ink)] [&::-webkit-slider-thumb]:bg-lemon [&::-webkit-slider-thumb]:[box-shadow:2px_2px_0_var(--color-ink)]',
  '[&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:[border:3px_solid_var(--color-ink)] [&::-moz-range-thumb]:bg-lemon [&::-moz-range-thumb]:[box-shadow:2px_2px_0_var(--color-ink)]',
].join(' ');

// fill="start" заливає доріжку від початку до кружечка (повзунок «до»),
// fill="end" — від кружечка до кінця (повзунок «від»). valueText — значення словами
// для програм зчитування («до 45 хв»). onChange отримує число
export default function RangeField({
  min,
  max,
  step = 1,
  value,
  valueText,
  fill = 'start',
  onChange,
  className = '',
  ...rest
}) {
  const clamped = Math.min(Math.max(value, min), max);
  const percent = ((clamped - min) / (max - min)) * 100;
  const [before, after] =
    fill === 'start'
      ? ['var(--color-pink)', 'var(--color-white)']
      : ['var(--color-white)', 'var(--color-pink)'];

  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={clamped}
      aria-valuetext={valueText}
      onChange={(event) => onChange(Number(event.target.value))}
      style={{ '--track': `linear-gradient(90deg, ${before} ${percent}%, ${after} ${percent}%)` }}
      className={`${RANGE} ${className}`}
      {...rest}
    />
  );
}
