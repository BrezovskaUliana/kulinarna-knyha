import { useEffect, useRef } from 'react';

// Підключає нативний <dialog> до стану open/onClose. showModal() сам переносить фокус усередину,
// робить решту сторінки недоступною (фокус не виходить за вікно) і закриває вікно клавішею Esc.
// Хук повертає пропси, які треба передати елементу <dialog>.
export function useDialog(open, onClose) {
  const ref = useRef(null);
  const pressedOnBackdrop = useRef(false);

  useEffect(() => {
    if (!open) return undefined;
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      // Повертаємо фокус на кнопку, яка відкрила вікно
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open]);

  return {
    ref,
    // Браузер закрив вікно сам (Esc) — повідомляємо батьківський компонент
    onClose: () => {
      if (open) onClose();
    },
    // Клік по затемненню навколо вікна закриває його; натиснути й відпустити треба саме там,
    // щоб виділення тексту, яке закінчилося за межами вікна, не закривало його
    onMouseDown: (event) => {
      pressedOnBackdrop.current = event.target === event.currentTarget;
    },
    onClick: (event) => {
      if (pressedOnBackdrop.current && event.target === event.currentTarget) onClose();
    },
  };
}
