import { PRODUCT_GROUPS, PRODUCT_GROUP_CODES } from './constants.js';
import { toBaseUnit, toGrams } from './units.js';
import { normalizeAndRound } from './scaling.js';

// Порівняння назв за українським алфавітом; апостроф і розділові знаки не впливають на порядок
const collator = new Intl.Collator('uk', { ignorePunctuation: true });

/**
 * @typedef {object} ShoppingItem
 * @property {number} ingredientId
 * @property {string} name
 * @property {string} group код групи з PRODUCT_GROUPS
 * @property {number|null} quantity null для «за смаком»
 * @property {string} unit код з UNITS
 */

/**
 * Складає список покупок з кількох рецептів: однакові інгредієнти сумуються.
 * Формула: Q = Σ qᵢ·kᵢ, kᵢ = N_обр / N_баз (в одній базовій одиниці).
 * Об’єм і маса одного інгредієнта сумуються в грамах через густину.
 * @param {{ recipe: { servings: number, ingredients: import('./units.js').RecipeLine[] }, servings: number }[]} entries
 * @returns {ShoppingItem[]} відсортовані за групою, потім за назвою
 */
export function aggregateShoppingList(entries) {
  const items = [];
  for (const { info, measured } of collectLines(entries).values()) {
    // Інгредієнт лише «за смаком» — один рядок без кількості
    if (measured.length === 0) {
      items.push(makeItem(info, null, 'to_taste'));
      continue;
    }
    const sums = sumByUnit(measured);
    for (const unit of Object.keys(sums)) {
      const rounded = normalizeAndRound(sums[unit], unit);
      items.push(makeItem(info, rounded.quantity, rounded.unit));
    }
  }
  return items.sort(compareItems);
}

// Рядки всіх рецептів за інгредієнтом; кількість уже помножена на kᵢ
function collectLines(entries) {
  const byIngredient = new Map();
  for (const entry of entries) {
    const k = entry.servings / entry.recipe.servings;
    for (const line of entry.recipe.ingredients) {
      if (!byIngredient.has(line.ingredientId)) {
        byIngredient.set(line.ingredientId, { info: line, measured: [] });
      }
      if (typeof line.quantity === 'number' && line.unit !== 'to_taste') {
        byIngredient.get(line.ingredientId).measured.push({ ...line, quantity: line.quantity * k });
      }
    }
  }
  return byIngredient;
}

// Суми кількостей одного інгредієнта за одиницями: { одиниця: сума }
function sumByUnit(lines) {
  const sums = {};
  // Усі рядки в одній одиниці — сумуємо в ній
  if (lines.every((line) => line.unit === lines[0].unit)) {
    for (const line of lines) addTo(sums, line.unit, line.quantity);
    return sums;
  }
  // Одна базова одиниця (наприклад, г і кг) — сумуємо в ній
  const inBase = lines.map((line) => toBaseUnit(line.quantity, line.unit));
  if (inBase.every((item) => item.base === inBase[0].base)) {
    for (const item of inBase) addTo(sums, item.base, item.quantity);
    return sums;
  }
  // Різні бази — у грами все, що можна перевести; решта окремо у своїй базі
  for (let i = 0; i < lines.length; i++) {
    const grams = toGrams(lines[i].quantity, lines[i].unit, lines[i]);
    if (grams === null) addTo(sums, inBase[i].base, inBase[i].quantity);
    else addTo(sums, 'g', grams);
  }
  return sums;
}

function addTo(sums, unit, quantity) {
  sums[unit] = (sums[unit] || 0) + quantity;
}

function makeItem(line, quantity, unit) {
  return { ingredientId: line.ingredientId, name: line.name, group: line.group, quantity, unit };
}

// Код групи; невідома група вважається «іншим»
function knownGroup(code) {
  return PRODUCT_GROUP_CODES.includes(code) ? code : 'other';
}

// Спершу за порядком груп, потім за назвою
function compareItems(a, b) {
  const byGroup =
    PRODUCT_GROUP_CODES.indexOf(knownGroup(a.group)) -
    PRODUCT_GROUP_CODES.indexOf(knownGroup(b.group));
  if (byGroup !== 0) return byGroup;
  return collator.compare(a.name, b.name);
}

/**
 * Розкладає рядки списку за групами продуктів для показу та PDF.
 * Формула: групи йдуть у порядку PRODUCT_GROUPS, порожні пропускаються; невідома група — «інше».
 * @param {ShoppingItem[]} items рядки можуть мати й інші поля (наприклад, id та checked)
 * @returns {{ group: string, label: string, items: ShoppingItem[] }[]}
 */
export function groupItems(items) {
  const groups = [];
  for (const group of PRODUCT_GROUPS) {
    const groupList = items.filter((item) => knownGroup(item.group) === group.code);
    if (groupList.length > 0) {
      groups.push({ group: group.code, label: group.label, items: groupList });
    }
  }
  return groups;
}
