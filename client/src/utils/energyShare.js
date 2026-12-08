// Скільки кілокалорій дає 1 г макронутрієнта (коефіцієнти Атвотера)
const KCAL_PER_GRAM = { protein: 4, fat: 9, carbs: 4 };
const MACROS = ['protein', 'fat', 'carbs'];

/**
 * Частка енергії порції, яку дає кожен макронутрієнт: білки, жири й вуглеводи.
 * Енергію рахуємо з грамів за коефіцієнтами Атвотера: білки 4, жири 9, вуглеводи 4 ккал на 1 г.
 * Число з плитки «ккал» сюди не береться: воно йде з довідника продуктів і з сумою за грамами
 * точно не збігається. Відсотки округлюємо до цілих методом найбільшої остачі: спершу
 * відкидаємо дробові частини, а відсотки, яких бракує до 100, віддаємо часткам з найбільшою
 * остачею. Тому разом вони завжди дають рівно 100.
 * Формула: Eᵢ = mᵢ · kᵢ; pᵢ = Eᵢ / (E_б + E_ж + E_в) · 100.
 * @param {{ protein: number, fat: number, carbs: number }} grams білки, жири й вуглеводи, г
 * @returns {{ protein: number, fat: number, carbs: number } | null} цілі відсотки;
 *   null, якщо енергії немає зовсім (усі маси нульові)
 */
export function energyShare({ protein, fat, carbs }) {
  const grams = { protein, fat, carbs };
  const energy = MACROS.map((key) => Math.max(Number(grams[key]) || 0, 0) * KCAL_PER_GRAM[key]);
  const sum = energy.reduce((total, value) => total + value, 0);
  if (sum === 0) return null;

  const exact = energy.map((value) => (value / sum) * 100);
  const shares = exact.map((value) => Math.floor(value));
  const missing = 100 - shares.reduce((total, value) => total + value, 0);
  const byRemainder = [0, 1, 2].sort((a, b) => exact[b] - shares[b] - (exact[a] - shares[a]));
  for (const index of byRemainder.slice(0, missing)) shares[index] += 1;

  return { protein: shares[0], fat: shares[1], carbs: shares[2] };
}
