import { DIFFICULTY_LABELS, SORT_CODES } from '@cookbook/shared';
import { formatKcal, formatMinutes, formatNumber } from '../../utils/format.js';

// Скільки рецептів на одній сторінці каталогу
export const PAGE_SIZE = 12;

// Найдовший пошуковий запит, який приймає сервер
const QUERY_MAX_LENGTH = 100;

// Позиції повзунка часу, хв. Ще одна, остання позиція праворуч — «будь-який»
export const TIME_STOPS = [10, 15, 20, 30, 45, 60, 90, 120, 180, 240];

// Калорії на порцію: від 0 до 1200 з кроком 50; 1200 на повзунку «до» — без верхньої межі
export const KCAL_MAX = 1200;
export const KCAL_STEP = 50;

// Найменший рейтинг; undefined — без обмеження
export const RATING_OPTIONS = [
  { value: undefined, label: 'Будь-який' },
  { value: 3, label: '3+' },
  { value: 4, label: '4+' },
  { value: 4.5, label: '4,5+' },
];

// Складність: код для сервера і скільки стовпчиків зафарбовано на значку
export const DIFFICULTY_OPTIONS = [
  { code: 'EASY', level: 1 },
  { code: 'MEDIUM', level: 2 },
  { code: 'HARD', level: 3 },
].map((option) => ({ ...option, label: DIFFICULTY_LABELS[option.code] }));

export const RECIPE_FORMS = ['рецепт', 'рецепти', 'рецептів'];
export const ACTIVE_FORMS = ['активний', 'активні', 'активних'];

// Довгий пошуковий запит на «пігулці» обрізаємо: пігулка не переноситься на другий рядок
const QUERY_CHIP_LENGTH = 24;

// Запит так, як його перевіряє сервер: без пробілів по краях і не довший за 100 символів
export function cleanQuery(q) {
  return q.trim().slice(0, QUERY_MAX_LENGTH);
}

// Фільтри з адреси, які сервер прийме: задовгий запит обрізаємо, а невідоме
// сортування вважаємо порожнім (порядок сервера за замовчуванням)
export function cleanFilters(filters) {
  return {
    ...filters,
    q: cleanQuery(filters.q),
    sort: SORT_CODES.includes(filters.sort) ? filters.sort : '',
  };
}

// Значення повзунків з фільтрів (те, що зараз в адресі)
export function pickRanges({ maxTime, kcalMin, kcalMax }) {
  return { maxTime, kcalMin, kcalMax };
}

export function timeLabel(maxTime) {
  return maxTime === undefined ? 'будь-який' : `до ${formatMinutes(maxTime)}`;
}

export function kcalLabel({ kcalMin, kcalMax }) {
  if (kcalMin === undefined && kcalMax === undefined) return 'будь-які';
  if (kcalMin === undefined) return `до ${formatKcal(kcalMax)}`;
  if (kcalMax === undefined) return `від ${formatKcal(kcalMin)}`;
  return `${formatNumber(kcalMin, 0)}–${formatKcal(kcalMax)}`;
}

// Назва інгредієнта: undefined — ще вантажиться, null — не вдалося отримати
export function ingredientName(names, id) {
  if (names[id] === undefined) return '…';
  return names[id] ?? `інгредієнт №${id}`;
}

// Увімкнені фільтри як «пігулки» з ×: підпис, іконка і зміна, яка цей фільтр прибирає
export function describeFilters(filters, { categories, names }) {
  const items = [];
  const { q, category, include, exclude, difficulty } = filters;

  if (q) {
    const shortQuery = q.length > QUERY_CHIP_LENGTH ? `${q.slice(0, QUERY_CHIP_LENGTH - 1)}…` : q;
    items.push({
      key: 'q',
      label: `«${shortQuery}»`,
      icon: 'search',
      removeLabel: `Прибрати пошук «${q}»`,
      change: { q: '' },
    });
  }
  if (category) {
    const name = categories.find((item) => item.slug === category)?.name ?? category;
    items.push({ key: 'category', label: name, change: { category: '' } });
  }
  if (filters.maxTime !== undefined) {
    items.push({
      key: 'maxTime',
      label: timeLabel(filters.maxTime),
      icon: 'clock',
      change: { maxTime: undefined },
    });
  }
  if (filters.kcalMin !== undefined || filters.kcalMax !== undefined) {
    items.push({
      key: 'kcal',
      label: kcalLabel(filters),
      icon: 'flame',
      change: { kcalMin: undefined, kcalMax: undefined },
    });
  }
  for (const code of difficulty) {
    items.push({
      key: `difficulty-${code}`,
      label: DIFFICULTY_LABELS[code] ?? code,
      change: { difficulty: difficulty.filter((item) => item !== code) },
    });
  }
  if (filters.minRating !== undefined) {
    items.push({
      key: 'minRating',
      label: `рейтинг ${formatNumber(filters.minRating)}+`,
      icon: 'star',
      change: { minRating: undefined },
    });
  }
  for (const id of include) {
    const name = ingredientName(names, id);
    items.push({
      key: `include-${id}`,
      label: `є: ${name}`,
      icon: 'plus',
      removeLabel: `Прибрати «${name}» зі списку «Має бути»`,
      change: { include: include.filter((item) => item !== id) },
    });
  }
  for (const id of exclude) {
    const name = ingredientName(names, id);
    items.push({
      key: `exclude-${id}`,
      label: `без: ${name}`,
      icon: 'minus',
      removeLabel: `Прибрати «${name}» зі списку «Без»`,
      change: { exclude: exclude.filter((item) => item !== id) },
    });
  }
  return items;
}
