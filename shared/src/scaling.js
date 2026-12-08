import { UNITS } from './constants.js';

// Одиниці, у яких дробова частина пишеться знаком ¼, ½ або ¾
const GLYPH_UNITS = ['tsp', 'tbsp', 'cup', 'pcs'];

// Знаки для чвертей: 0, ¼, ½, ¾
const QUARTER_GLYPHS = ['', '¼', '½', '¾'];

// Числа по-українському: десяткова кома, до трьох знаків після неї (0,125 скл.), без пробілів у тисячах
const FRACTION_DIGITS = 3;
const numberFormat = new Intl.NumberFormat('uk', {
  maximumFractionDigits: FRACTION_DIGITS,
  useGrouping: false,
});

// Форми слова «дрібка» за правилами множини української мови
const pluralRules = new Intl.PluralRules('uk');
const PINCH_WORDS = { one: UNITS.pinch.label, few: 'дрібки', many: 'дрібок', other: 'дрібки' };

/**
 * Подає кількість у зручнішій одиниці: г ↔ кг, мл ↔ л, ч. л. → ст. л. (від 3 ч. л.).
 * Формула: q' = q · k₁ / k₂, де k₁ і k₂ — множники старої та нової одиниці до базової.
 * @param {number|null} quantity
 * @param {string} unit код з UNITS
 * @returns {{ quantity: number|null, unit: string }}
 */
export function normalizeUnit(quantity, unit) {
  if (typeof quantity !== 'number') return { quantity, unit };
  if (unit === 'g' && quantity >= 1000) return convert(quantity, 'g', 'kg');
  if (unit === 'kg' && quantity < 1) return convert(quantity, 'kg', 'g');
  if (unit === 'ml' && quantity >= 1000) return convert(quantity, 'ml', 'l');
  if (unit === 'l' && quantity < 1) return convert(quantity, 'l', 'ml');
  if (unit === 'tsp' && quantity >= 3) return convert(quantity, 'tsp', 'tbsp');
  return { quantity, unit };
}

// Переводить кількість в іншу одиницю того самого виду
function convert(quantity, fromUnit, toUnit) {
  return { quantity: (quantity * UNITS[fromUnit].toBase) / UNITS[toUnit].toBase, unit: toUnit };
}

/**
 * Округлює кількість до зручного кроку для одиниці; додатна кількість не стає нулем.
 * Формула: q' = round(q / h) · h, де h — крок: г і мл — 1, 5 або 10; кг і л — 0,05;
 * ложки й склянки — ¼; шт. — ½ (до 3) або 1; дрібки — 1.
 * @param {number|null} quantity
 * @param {string} unit код з UNITS
 * @returns {number|null}
 */
export function roundForUnit(quantity, unit) {
  if (typeof quantity !== 'number') return null;
  const step = roundingStep(quantity, unit);
  if (step === null) return quantity;
  let rounded = Math.round(quantity / step) * step;
  if (quantity > 0 && rounded === 0) rounded = step;
  // Прибираємо похибку дробів, щоб не було 0,30000000000000004
  return Math.round(rounded * 100) / 100;
}

// Крок округлення; null — одиницю не округлюємо
function roundingStep(quantity, unit) {
  if (unit === 'g' || unit === 'ml') {
    if (quantity < 10) return 1;
    if (quantity < 100) return 5;
    return 10;
  }
  if (unit === 'kg' || unit === 'l') return 0.05;
  if (unit === 'tsp' || unit === 'tbsp' || unit === 'cup') return 0.25;
  if (unit === 'pcs') return quantity < 3 ? 0.5 : 1;
  if (unit === 'pinch') return 1;
  return null;
}

/**
 * Нормалізує та округлює; якщо округлення перейшло поріг, повторює ще раз (999 г → 1 кг).
 * Формула: N → R → N → R, де N — normalizeUnit, R — roundForUnit.
 * @param {number|null} quantity
 * @param {string} unit код з UNITS
 * @returns {{ quantity: number|null, unit: string }}
 */
export function normalizeAndRound(quantity, unit) {
  if (typeof quantity !== 'number') return { quantity: null, unit };
  const first = normalizeUnit(quantity, unit);
  const second = normalizeUnit(roundForUnit(first.quantity, first.unit), first.unit);
  return { quantity: roundForUnit(second.quantity, second.unit), unit: second.unit };
}

/**
 * Подає кількість у зручнішій одиниці (normalizeUnit) без округлення, якщо число в ній
 * записується точно: у кг і л — до двох знаків після коми, в інших одиницях — до трьох.
 * Інакше лишає одиницю, яку вказав автор: 1500 г → 1,5 кг, 1250 г → 1,25 кг, 0,4 кг → 400 г,
 * а 1001 г і 4 ч. л. лишаються як є.
 * @param {number|null} quantity
 * @param {string} unit код з UNITS
 * @returns {{ quantity: number|null, unit: string }}
 */
export function normalizeExact(quantity, unit) {
  const value = normalizeUnit(quantity, unit);
  if (value.unit === unit) return value;
  const digits = value.unit === 'kg' || value.unit === 'l' ? 2 : FRACTION_DIGITS;
  return isMultipleOf(value.quantity, 10 ** -digits) ? value : { quantity, unit };
}

/**
 * Подає кількість текстом: «1,5 кг», «1½ ст. л.», «3 дрібки», «за смаком».
 * Кількість тут не округлюється: округлюють scaleIngredients і aggregateShoppingList, коли
 * кількість порцій змінено. Зручнішу одиницю беремо, лише якщо в ній число записується точно
 * (normalizeExact): 1500 г → «1,5 кг», а 1001 г і 4 ч. л. лишаються «1001 г» і «4 ч. л.».
 * Формула: текст = число + пробіл + одиниця; чверті в ложках, склянках і штуках — знаками ¼, ½, ¾.
 * @param {number|null} quantity
 * @param {string} unit код з UNITS
 * @returns {string}
 */
export function formatQuantity(quantity, unit) {
  if (typeof quantity !== 'number' || unit === 'to_taste') return UNITS.to_taste.label;
  const value = normalizeExact(quantity, unit);
  if (value.unit === 'pinch') {
    return `${numberFormat.format(value.quantity)} ${PINCH_WORDS[pluralRules.select(value.quantity)]}`;
  }
  const number =
    GLYPH_UNITS.includes(value.unit) && isMultipleOf(value.quantity, 0.25)
      ? formatWithGlyph(value.quantity)
      : numberFormat.format(value.quantity);
  const label = UNITS[value.unit] ? UNITS[value.unit].label : value.unit;
  return `${number} ${label}`;
}

// Чи кратне число кроку step; похибку дробів не враховуємо (16,5 / 15 = 1,1 ст. л.)
function isMultipleOf(value, step) {
  const steps = value / step;
  return Math.abs(steps - Math.round(steps)) < 1e-6;
}

// Число, кратне ¼, з дробовою частиною знаком: 0,25 → ¼, 1,5 → 1½, 2 → 2
function formatWithGlyph(value) {
  const quarters = Math.round(value * 4);
  const whole = Math.floor(quarters / 4);
  const glyph = QUARTER_GLYPHS[quarters % 4];
  if (whole === 0 && glyph) return glyph;
  return numberFormat.format(whole) + glyph;
}

/**
 * Перераховує інгредієнти на іншу кількість порцій; вхідний масив не змінюється.
 * Формула: k = N′ / N, q′ = k·q. Якщо k ≠ 1, q′ переводиться в зручну одиницю й округлюється
 * до кроку (normalizeAndRound); при k = 1 кількості лишаються такими, як їх записав автор.
 * @param {import('./units.js').RecipeLine[]} lines
 * @param {number} baseServings порцій у рецепті
 * @param {number} newServings потрібна кількість порцій
 * @returns {import('./units.js').RecipeLine[]}
 */
export function scaleIngredients(lines, baseServings, newServings) {
  const k = newServings / baseServings;
  // Ті самі порції: нічого не перераховуємо й не округлюємо
  if (k === 1) return lines.map((line) => ({ ...line }));
  return lines.map((line) => {
    // «За смаком» лишаємо як є
    if (typeof line.quantity !== 'number' || line.unit === 'to_taste') return { ...line };
    const scaled = normalizeAndRound(line.quantity * k, line.unit);
    return { ...line, quantity: scaled.quantity, unit: scaled.unit };
  });
}
