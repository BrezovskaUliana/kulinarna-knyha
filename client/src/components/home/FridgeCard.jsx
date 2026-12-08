import { useState } from 'react';
import { Sparkle } from '../decor/Doodles.jsx';
import Icon from '../icons/Icon.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { useReveal } from '../../hooks/useReveal.js';
import { pluralize } from '../../utils/format.js';
import { MAGNETS } from './FridgeMagnets.js';

// Форма магніта (і його заглушки): висота щонайменше 44px, контур 3px, кружечок з іконкою зліва
const MAGNET_SHAPE =
  'inline-flex min-h-11 items-center gap-[0.5em] rounded-input border-3 py-[0.55em] pr-[0.95em] pl-[0.55em] text-base leading-[1.1] font-bold max-sm:py-[0.48em] max-sm:pr-[0.8em] max-sm:pl-[0.48em] max-sm:text-[0.92rem]';
const MAGNET_MOTION =
  'tilt cursor-pointer [transition:rotate_.35s_var(--ease-spring),translate_.15s_var(--ease-spring),box-shadow_.15s,background-color_.2s,border-color_.2s] active:translate-[3px] active:shadow-none';
// Вимкнений магніт — білий з пунктиром; увімкнений — кольоровий, з тінню й нахилом
const MAGNET_OFF =
  'border-dashed border-ink/55 bg-white text-ink-soft hover:-translate-x-px hover:-translate-y-0.5 hover:border-ink';
const MAGNET_ON =
  'border-ink text-ink shadow-sm hover:-translate-x-0.5 hover:-translate-y-[3px] hover:shadow-md';
const DOT =
  'grid size-[26px] shrink-0 place-items-center rounded-full border-[2.5px] max-sm:size-[22px]';
const MAGNETS_LIST = 'flex flex-wrap gap-x-3 gap-y-3.5 max-sm:gap-x-2 max-sm:gap-y-2.5';

function Magnet({ magnet, pressed, onToggle }) {
  // Магніт «підстрибує» лише після клацання. Клас знімаємо, коли анімація скінчилась,
  // тож наступне клацання запустить її знову
  const [popping, setPopping] = useState(false);

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => {
        setPopping(true);
        onToggle(magnet.id);
      }}
      onAnimationEnd={() => setPopping(false)}
      style={pressed ? { '--tilt': `${magnet.tilt}deg` } : undefined}
      className={`${MAGNET_SHAPE} ${MAGNET_MOTION} ${pressed ? `${MAGNET_ON} ${magnet.tone}` : MAGNET_OFF} ${popping ? 'animate-pop' : ''}`}
    >
      <span
        className={`${DOT} ${pressed ? 'border-ink bg-ink text-white' : 'border-current bg-white'}`}
      >
        <Icon name={pressed ? 'check' : 'plus'} className="size-3.5" />
      </span>
      {magnet.label}
    </button>
  );
}

// Дверцята холодильника з ручкою: лічильник обраних продуктів і магніти-перемикачі.
// magnets — магніти, знайдені в довіднику (з id); selectedIds — id увімкнених
export default function FridgeCard({ magnets, selectedIds, loading, onToggle }) {
  const revealRef = useReveal();
  const count = selectedIds.length;

  return (
    <div
      ref={revealRef}
      className="relative rounded-t-[34px] rounded-b-[24px] border-3 border-ink bg-white pt-[30px] pr-[30px] pb-[26px] pl-[58px] shadow-[12px_12px_0_var(--color-ink)] max-sm:rounded-t-[28px] max-sm:rounded-b-[20px] max-sm:pt-[22px] max-sm:pr-[18px] max-sm:pb-5 max-sm:pl-10 max-sm:shadow-[8px_8px_0_var(--color-ink)]"
    >
      <span
        aria-hidden="true"
        className="absolute top-[34px] left-5 h-[140px] w-4 rounded-full border-3 border-ink bg-lemon shadow-xs max-sm:top-[26px] max-sm:left-[13px] max-sm:h-[100px] max-sm:w-3"
      />
      <div className="mb-[22px] flex flex-wrap items-center justify-between gap-3 border-b-3 border-dashed border-ink pb-[18px]">
        <h3 className="text-[1.55rem] leading-[1.1] font-black tracking-[-0.03em] max-sm:text-[1.2rem]">
          Мій холодильник
        </h3>
        {loading ? (
          <Skeleton className="h-[34px] w-[130px] rounded-full border-[2.5px] border-ink" />
        ) : (
          <p
            style={{ '--tilt': '2deg' }}
            className="tilt inline-flex items-baseline gap-[0.3em] rounded-full border-[2.5px] border-ink bg-lime px-[0.85em] py-[0.45em] text-[0.9rem] leading-none font-semibold whitespace-nowrap shadow-[3px_3px_0_var(--color-ink)]"
          >
            <b className="font-display text-[1.1rem] leading-none font-black">{count}</b>{' '}
            {pluralize(count, ['продукт', 'продукти', 'продуктів'])}
          </p>
        )}
      </div>

      {loading ? (
        <>
          <p role="status" className="sr-only">
            Відкриваємо холодильник…
          </p>
          {/* Заглушки мають ту саму форму й ширину, що й магніти, тож нічого не стрибає */}
          <ul aria-hidden="true" className={MAGNETS_LIST}>
            {MAGNETS.map((magnet) => (
              <li key={magnet.name}>
                <span
                  className={`skeleton ${MAGNET_SHAPE} border-dashed border-ink/40 text-transparent`}
                >
                  <span className={`${DOT} border-ink/30`} />
                  {magnet.label}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <ul aria-label="Продукти, які є вдома" className={MAGNETS_LIST}>
          {magnets.map((magnet) => (
            <li key={magnet.id}>
              <Magnet
                magnet={magnet}
                pressed={selectedIds.includes(magnet.id)}
                onToggle={onToggle}
              />
            </li>
          ))}
        </ul>
      )}

      <p className="mt-6 flex items-center gap-2 font-hand text-[1.3rem] leading-[1.15] font-bold max-sm:text-[1.15rem]">
        <Sparkle tone="lemon" className="size-[22px] shrink-0" />
        сіль, перець і воду рахуємо автоматично: вони є в кожній кухні
      </p>
    </div>
  );
}
