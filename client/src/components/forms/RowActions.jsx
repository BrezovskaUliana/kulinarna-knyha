import Icon from '../icons/Icon.jsx';

// Кругла кнопка 44px з контуром: під курсором «натискається», вимкнена — бліда
const BUTTON =
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-3 border-ink text-ink shadow-xs [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s] enabled:hover:translate-px enabled:hover:shadow-none enabled:active:translate-[2px] disabled:cursor-not-allowed disabled:opacity-40';

// Кнопки рядка без перетягування: вище, нижче й видалити (коралова). noun — «інгредієнт» чи
// «крок», n — номер рядка: з них складаються підписи «Перемістити крок 2 вище».
// data-action потрібен, щоб після перестановки повернути фокус на ту саму кнопку
export default function RowActions({
  noun,
  n,
  isFirst,
  isLast,
  canRemove,
  onUp,
  onDown,
  onRemove,
  className = '',
}) {
  const up = `Перемістити ${noun} ${n} вище`;
  const down = `Перемістити ${noun} ${n} нижче`;
  const remove = `Видалити ${noun} ${n}`;

  return (
    <div className={`flex gap-1.5 ${className}`}>
      <button
        type="button"
        data-action="up"
        aria-label={up}
        title={up}
        disabled={isFirst}
        onClick={onUp}
        className={`${BUTTON} bg-white enabled:hover:bg-lemon`}
      >
        <Icon name="up" className="size-5" />
      </button>
      <button
        type="button"
        data-action="down"
        aria-label={down}
        title={down}
        disabled={isLast}
        onClick={onDown}
        className={`${BUTTON} bg-white enabled:hover:bg-lemon`}
      >
        <Icon name="up" className="size-5 rotate-180" />
      </button>
      <button
        type="button"
        data-action="remove"
        aria-label={remove}
        title={remove}
        disabled={!canRemove}
        onClick={onRemove}
        className={`${BUTTON} bg-coral`}
      >
        <Icon name="close" className="size-4" />
      </button>
    </div>
  );
}
