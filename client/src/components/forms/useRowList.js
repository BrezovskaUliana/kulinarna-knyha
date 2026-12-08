import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { useFieldArray, useFormContext } from 'react-hook-form';

// Список рядків форми (інгредієнти чи кроки) на useFieldArray, а ще фокус для клавіатури:
// новий рядок одразу отримує фокус у перше поле, після перестановки фокус лишається на кнопці
// переміщеного рядка, після видалення переходить у сусідній рядок.
// firstField — назва першого поля рядка; рядок у розмітці позначають data-row={field.id}
export function useRowList(name, firstField) {
  const { control, setFocus } = useFormContext();
  const { fields, append, move, remove } = useFieldArray({ control, name });
  const listRef = useRef(null);

  function add(row) {
    append(row, { focusName: `${name}.${fields.length}.${firstField}` });
  }

  // action — кнопка, яку натиснули: up чи down
  function moveRow(index, to, action) {
    const rowId = fields[index].id;
    // flushSync: React переставляє рядки одразу, і кнопку можна знайти вже на новому місці
    flushSync(() => move(index, to));
    const row = listRef.current.querySelector(`[data-row="${rowId}"]`);
    // Рядок став першим чи останнім, і його кнопка вимкнулася: фокус на сусідню кнопку
    const button =
      row.querySelector(`[data-action="${action}"]:enabled`) ??
      row.querySelector('[data-action]:enabled');
    button?.focus();
  }

  function removeRow(index) {
    const last = fields.length - 2;
    flushSync(() => remove(index));
    // Фокус — у рядок, що став на місце видаленого, або в попередній, якщо видалили останній
    setFocus(`${name}.${Math.min(index, last)}.${firstField}`);
  }

  return { fields, listRef, add, moveRow, removeRow };
}
