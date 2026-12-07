// Форматування чисел, часу й дат для українського інтерфейсу (Intl, десяткова кома)
const LOCALE = 'uk-UA';
// Нерозривний пробіл: число не відривається від одиниці виміру при перенесенні рядка
const NBSP = ' ';
const EMPTY = '—';

const pluralRules = new Intl.PluralRules('uk');
const ratingFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const DIFFICULTY_LABELS = {
  EASY: 'Легко',
  MEDIUM: 'Середньо',
  HARD: 'Складно',
};

function isMissing(value) {
  return value === null || value === undefined || Number.isNaN(value);
}

// Форма слова за числом: pluralize(5, ['рецепт', 'рецепти', 'рецептів']) → «рецептів»
export function pluralize(n, [one, few, many]) {
  const category = pluralRules.select(n);
  if (category === 'one') return one;
  if (category === 'many') return many;
  // few, а також other — для дробових чисел («2,5 години»)
  return few;
}

export function formatNumber(n, maxFractionDigits = 1) {
  if (isMissing(n)) return EMPTY;
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: maxFractionDigits }).format(n);
}

// 45 → «45 хв», 60 → «1 год», 80 → «1 год 20 хв»
export function formatMinutes(min) {
  if (isMissing(min)) return EMPTY;
  const total = Math.round(min);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes}${NBSP}хв`;
  if (minutes === 0) return `${hours}${NBSP}год`;
  return `${hours}${NBSP}год ${minutes}${NBSP}хв`;
}

// 214.6 → «215 ккал»
export function formatKcal(n) {
  if (isMissing(n)) return EMPTY;
  return `${formatNumber(Math.round(n), 0)}${NBSP}ккал`;
}

// 4.56 → «4,6»
export function formatRating(avg) {
  if (isMissing(avg)) return EMPTY;
  return ratingFormat.format(avg);
}

// «2026-12-07T10:00:00Z» → «7 грудня 2026» (без «р.», яке додає Intl)
export function formatDate(iso) {
  if (!iso) return EMPTY;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return EMPTY;
  return dateFormat
    .formatToParts(date)
    .filter((part) => part.type === 'day' || part.type === 'month' || part.type === 'year')
    .map((part) => part.value)
    .join(' ');
}

export function formatDifficulty(code) {
  return DIFFICULTY_LABELS[code] ?? EMPTY;
}
