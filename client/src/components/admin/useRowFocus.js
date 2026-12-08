import { useLayoutEffect, useRef } from 'react';

// Фокус після дії над рядком таблиці адмін-панелі. Поки таблиця перечитується, рядки стоять
// на місці, а їхні кнопки дій не спрацьовують (busy в AdminTable), тож фокус лишається на
// кнопці, і вікно підтвердження повертає його туди ж. Але після перечитування рядка може вже
// не бути: рецепт пішов з черги, запис видалено або він більше не підходить під пошук. Тоді
// фокус переходить на рядок, що став на це місце, або на попередній, а коли рядків не
// лишилося — на заголовок вкладки. Фокус, що стоїть на справжньому елементі сторінки, не чіпаємо.
// loading — таблиця перечитується. tableRef передають в AdminTable, headingRef — заголовку
// вкладки з tabIndex={-1}.
// focusAfterReload(key, action, { last }) викликають разом із перечитуванням: key — ключ рядка,
// action — назва кнопки дії (проп action в IconAction): фокус стане на таку саму кнопку рядка.
// Без action фокус стає на сам рядок — так після дії без підтвердження (публікації) повторне
// Enter нічого не робить. last — видалено єдиний рядок сторінки й таблиця переходить на
// попередню: фокус стане на її останній рядок, сусіда видаленого.
// focusHeadingAfterReload() — для кнопок, які зникають разом із вмістом (повтор після помилки,
// скидання пошуку в порожньому стані): коли перечитування скінчиться, фокус стане на заголовок
export function useRowFocus(loading) {
  const tableRef = useRef(null);
  const headingRef = useRef(null);
  const target = useRef(null);

  const tableRows = () => Array.from(tableRef.current?.querySelectorAll('[data-row]') ?? []);

  function focusAfterReload(key, action, { last = false } = {}) {
    const rowKey = String(key);
    target.current = {
      key: rowKey,
      action,
      // Infinity — останній рядок, скільки б їх не було; -1 — рядка в таблиці ще немає
      // (наприклад, щойно створений запис)
      index: last ? Infinity : tableRows().findIndex((row) => row.dataset.row === rowKey),
      reloading: false,
    };
  }

  function focusHeadingAfterReload() {
    target.current = { heading: true, reloading: false };
  }

  // Без масиву залежностей: після кожного рендера дивимося, чи почалося перечитування
  // і чи вже скінчилося
  useLayoutEffect(() => {
    const pending = target.current;
    if (!pending) return;
    if (loading) {
      pending.reloading = true;
      return;
    }
    if (!pending.reloading) return;
    target.current = null;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    if (pending.heading) {
      headingRef.current?.focus();
      return;
    }

    const rows = tableRows();
    const at = Math.min(pending.index, rows.length - 1);
    const element = [rows.find((row) => row.dataset.row === pending.key), rows[at], rows[at - 1]]
      .map((row) =>
        pending.action
          ? row?.querySelector(`[data-action="${pending.action}"]:not(:disabled)`)
          : row,
      )
      .find(Boolean);
    (element ?? headingRef.current)?.focus();
  });

  return { tableRef, headingRef, focusAfterReload, focusHeadingAfterReload };
}
