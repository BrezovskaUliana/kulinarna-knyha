// Спільний вигляд текстових полів і списків: біле поле з товстим чорним контуром і жорсткою
// тінню. При помилці контур кораловий, а тло ледь рожевіє. Рамку фокусу малює базовий стиль
// (:focus-visible), контур при цьому не змінюється. Підказка в полі — чорнило на 70 %
// (#595959 на білому, контраст 7:1)
export function fieldClass(invalid) {
  const state = invalid ? 'border-coral bg-coral/10' : 'border-ink bg-white';
  return `min-h-12 w-full rounded-input border-3 px-4 text-base text-ink shadow-sm transition-colors placeholder:text-ink/70 disabled:cursor-not-allowed disabled:opacity-60 ${state}`;
}
