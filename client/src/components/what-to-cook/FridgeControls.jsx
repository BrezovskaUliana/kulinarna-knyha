import Tape from '../decor/Tape.jsx';
import IngredientCombobox from '../forms/IngredientCombobox.jsx';
import Button from '../ui/Button.jsx';
import Chip from '../ui/Chip.jsx';
import { MIN_OPTIONS } from './cookParams.js';

// Картка керування поруч із холодильником: пошук продукту, поріг збігу й очищення.
// selectedIds — увімкнені продукти (їх пошук не пропонує); min — поточний поріг у відсотках;
// inputRef потрапляє на поле пошуку, щоб сторінка могла повернути в нього фокус
export default function FridgeControls({
  selectedIds,
  min,
  onAdd,
  onMinChange,
  onClear,
  inputRef,
}) {
  return (
    <div className="relative mt-3.5 grid gap-6 rounded-card border-3 border-ink bg-white p-7 shadow-md max-sm:gap-5 max-sm:p-5">
      <Tape tone="pink" className="-top-4 right-10 rotate-3" />

      {/* Після вибору поле порожніє, а фокус лишається в ньому: можна одразу шукати наступний */}
      <IngredientCombobox
        ref={inputRef}
        id="cook-product"
        label="Додай продукт"
        placeholder="Наприклад, гречка або кабачок"
        clearOnSelect
        excludeIds={selectedIds}
        onSelect={onAdd}
      />

      <div role="group" aria-labelledby="cook-min-label">
        <p id="cook-min-label" className="text-[0.95rem] leading-snug font-bold">
          Скільки інгредієнтів має бути вдома
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {MIN_OPTIONS.map((option) => (
            <Chip key={option} pressed={option === min} onClick={() => onMinChange(option)}>
              від {option} %
            </Chip>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t-3 border-dashed border-ink pt-5">
        {/* Малий розмір і перенос підпису на вузькому телефоні: кнопка не вилазить за картку */}
        <Button
          variant="ghost"
          size="sm"
          icon="close"
          className="max-sm:max-w-full max-sm:whitespace-normal"
          disabled={selectedIds.length === 0}
          onClick={onClear}
        >
          Очистити холодильник
        </Button>
        <p className="min-w-0 flex-1 basis-56 font-hand text-[1.3rem] leading-[1.1] font-bold">
          що нижчий поріг, то більше страв, але й більше докупити
        </p>
      </div>
    </div>
  );
}
