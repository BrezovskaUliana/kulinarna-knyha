// Спільний вигляд текстових полів і списків; при помилці рамка стає червоною
export function fieldClass(invalid) {
  const border = invalid ? 'border-danger' : 'border-line-strong hover:border-ink-soft';
  return `w-full rounded-xl border bg-surface px-3.5 text-[0.9375rem] text-ink transition-colors placeholder:text-muted disabled:cursor-not-allowed disabled:bg-paper-deep disabled:opacity-70 ${border}`;
}
