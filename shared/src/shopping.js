import { PRODUCT_GROUPS, PRODUCT_GROUP_CODES } from './constants.js';
import { toBaseUnit, toGrams } from './units.js';
import { normalizeAndRound, normalizeExact, normalizeUnit } from './scaling.js';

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
 * Як і на сторінці рецепта, суму переводимо в зручну одиницю й округлюємо до кроку
 * (normalizeAndRound), лише якщо хоч один її доданок з рецепта на інші порції (kᵢ ≠ 1);
 * якщо всі рецепти взято на їхні власні порції, сума лишається точною. Виняток — сума, яку
 * довелося перевести в грами через густину чи масу штуки: її округлюємо вгору до кроку
 * (80 г + 2 ст. л. цукру = 105,56 г → 110 г), щоб купити не менше, ніж кажуть рецепти.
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
    for (const [unit, sum] of Object.entries(sums)) {
      const value = sumValue(sum, unit);
      items.push(makeItem(info, value.quantity, value.unit));
    }
  }
  return items.sort(compareItems);
}

// Сума з перерахованого рецепта — до найближчого кроку, як на його сторінці; переведена
// в грами — вгору до кроку; решта точна, як на сторінках рецептів
function sumValue(sum, unit) {
  if (sum.scaled) return normalizeAndRound(sum.quantity, unit);
  if (sum.converted) return roundUpSum(sum.quantity, unit);
  return exactSum(sum.quantity, unit);
}

// Суми, переведеної в грами (105,56 г), немає на жодній сторінці рецепта: округлюємо її
// вгору до кроку, щоб не купити менше: 105,56 г → 110 г, 6,585 г → 7 г, 1234,5 г → 1,25 кг.
// Як у normalizeAndRound, після округлення ще раз беремо зручнішу одиницю (995,5 г → 1 кг)
function roundUpSum(quantity, unit) {
  const first = normalizeUnit(quantity, unit);
  const second = normalizeUnit(ceilToStep(first.quantity, first.unit), first.unit);
  return { quantity: ceilToStep(second.quantity, second.unit), unit: second.unit };
}

// Найменше кратне кроку, не менше за кількість; додатна кількість не стає нулем.
// Крок той самий, що в roundForUnit: г — 1 (до 10 г), 5 (до 100 г) або 10, кг — 0,05
function ceilToStep(quantity, unit) {
  let step = 10;
  if (unit === 'kg') step = 0.05;
  else if (quantity < 10) step = 1;
  else if (quantity < 100) step = 5;
  // Допуск в мільйонну частку кроку — для похибки дробів: 10 г + 100 мл · 1,1 г/мл дає
  // 120,00000000000001 г, і без допуску вийшло б 130 г
  let steps = Math.ceil(quantity / step - 1e-6);
  if (quantity > 0 && steps < 1) steps = 1;
  // Прибираємо похибку множення, щоб не було 1,1500000000000001
  return Math.round(steps * step * 100) / 100;
}

// Сума без перерахунку порцій — така, як на сторінці рецепта: без округлення до кроку,
// зручніша одиниця лише тоді, коли число в ній точне (normalizeExact)
function exactSum(quantity, unit) {
  const value = normalizeExact(quantity, unit);
  // Прибираємо похибку дробів (0,1 + 0,2 = 0,30000000000000004): кількість пишуть до 0,001
  return { quantity: Math.round(value.quantity * 1000) / 1000, unit: value.unit };
}

// Рядки всіх рецептів за інгредієнтом; кількість уже помножена на kᵢ,
// scaled — рядок з рецепта, взятого не на його власні порції (kᵢ ≠ 1)
function collectLines(entries) {
  const byIngredient = new Map();
  for (const entry of entries) {
    const k = entry.servings / entry.recipe.servings;
    for (const line of entry.recipe.ingredients) {
      if (!byIngredient.has(line.ingredientId)) {
        byIngredient.set(line.ingredientId, { info: line, measured: [] });
      }
      if (typeof line.quantity === 'number' && line.unit !== 'to_taste') {
        const measured = byIngredient.get(line.ingredientId).measured;
        measured.push({ ...line, quantity: line.quantity * k, scaled: k !== 1 });
      }
    }
  }
  return byIngredient;
}

// Суми кількостей одного інгредієнта за одиницями: { одиниця: { quantity, scaled, converted } }
function sumByUnit(lines) {
  const sums = {};
  // Усі рядки в одній одиниці — сумуємо в ній
  if (lines.every((line) => line.unit === lines[0].unit)) {
    for (const line of lines) addTo(sums, line.unit, line.quantity, line.scaled);
    return sums;
  }
  // Одна базова одиниця (наприклад, г і кг) — сумуємо в ній
  const inBase = lines.map((line) => toBaseUnit(line.quantity, line.unit));
  if (inBase.every((item) => item.base === inBase[0].base)) {
    inBase.forEach((item, i) => addTo(sums, item.base, item.quantity, lines[i].scaled));
    return sums;
  }
  // Різні бази — у грами все, що можна перевести (об’єм і штуки — через густину чи масу
  // штуки, і тоді сума «переведена»); решта окремо у своїй базі
  for (let i = 0; i < lines.length; i++) {
    const grams = toGrams(lines[i].quantity, lines[i].unit, lines[i]);
    if (grams === null) addTo(sums, inBase[i].base, inBase[i].quantity, lines[i].scaled);
    else addTo(sums, 'g', grams, lines[i].scaled, inBase[i].base !== 'g');
  }
  return sums;
}

// Додає доданок до суми; сума «перерахована» (scaled) чи «переведена в грами» (converted),
// якщо такий хоч один її доданок
function addTo(sums, unit, quantity, scaled, converted = false) {
  const sum = sums[unit] || { quantity: 0, scaled: false, converted: false };
  sums[unit] = {
    quantity: sum.quantity + quantity,
    scaled: sum.scaled || scaled,
    converted: sum.converted || converted,
  };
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
