import { useId } from 'react';
import Icon from '../icons/Icon.jsx';

// Кругла рожева наліпка, по краю якої повільно (оберт за 18 с) біжить напис, а в центрі —
// кухарський ковпак. Декоративна: її батьківський блок прихований від програм зчитування.
// Розмір і місце задає className
export default function SpinBadge({ className = '' }) {
  // id кола, вздовж якого йде текст; useId дає унікальне значення без ручних назв
  const circleId = useId();

  return (
    <div className={`doodle pointer-events-none ${className}`}>
      <svg viewBox="0 0 200 200" className="size-full overflow-visible">
        <defs>
          <path id={circleId} d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0" />
        </defs>
        <circle cx="100" cy="100" r="96" strokeWidth="5" className="fill-pink stroke-ink" />
        <circle cx="100" cy="100" r="50" strokeWidth="5" className="fill-paper stroke-ink" />
        <g className="origin-[100px_100px] animate-spin [animation-duration:18s]">
          <text className="fill-ink font-display text-[15.5px] font-extrabold tracking-[0.1em]">
            <textPath href={`#${circleId}`} textLength="446" lengthAdjust="spacing">
              СВІЖЕ • ДОМАШНЄ • СМАЧНО • ПРОСТО •
            </textPath>
          </text>
        </g>
      </svg>
      {/* Ковпак займає 30 % наліпки й стоїть трохи вище центру, як у макеті */}
      <Icon
        name="chef"
        className="absolute top-[48%] left-1/2 size-[30%] -translate-x-1/2 -translate-y-1/2 text-ink"
      />
    </div>
  );
}
