import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Icon from '../icons/Icon.jsx';

const ToastContext = createContext(null);

const AUTO_DISMISS_MS = 5000;
const MAX_TOASTS = 4;

// Наліпка-сповіщення: успіх — лайм, інформація — лимон, помилка — корал; текст завжди чорний
const TONES = {
  success: 'bg-lime',
  info: 'bg-lemon',
  error: 'bg-coral',
};

// Значок у білому кружечку: галочка, зірочка або знак оклику (хрестик лишаємо кнопці закриття)
function ToastBadge({ type }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-white"
    >
      {type === 'success' && <Icon name="check" className="size-5" />}
      {type === 'info' && (
        <Icon name="sparkle" className="size-5 fill-lemon stroke-ink stroke-[1.6px]" />
      )}
      {type === 'error' && <span className="font-display text-lg leading-none font-black">!</span>}
    </span>
  );
}

let lastId = 0;

// Сповіщення внизу екрана. Успіх та інформацію зчитувач оголошує ввічливо, помилки — одразу.
// Тости — сповіщення рівня сторінки: відкрите модальне вікно затуляє їх і вимикає решту сторінки,
// тож повідомлення для такого вікна передаємо в його проп `error` (Modal)
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const api = useMemo(() => {
    function show(type, message, { title } = {}) {
      lastId += 1;
      const id = lastId;
      setToasts((list) => [...list, { id, type, message, title }].slice(-MAX_TOASTS));
      setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
      return id;
    }
    return {
      success: (message, options) => show('success', message, options),
      error: (message, options) => show('error', message, options),
      info: (message, options) => show('info', message, options),
      dismiss,
    };
  }, [dismiss]);

  // Наліпка виїжджає знизу й лишається нахиленою на −1° (анімація toast)
  function renderToast(toast) {
    return (
      <div
        key={toast.id}
        className={`pointer-events-auto flex w-full animate-toast items-center gap-3 rounded-tile border-3 border-ink py-2.5 pr-2 pl-3 text-ink shadow-md sm:w-96 ${TONES[toast.type]}`}
      >
        <ToastBadge type={toast.type} />
        <div className="min-w-0 flex-1 py-1 text-base leading-[1.35] font-bold">
          {toast.title && (
            <p className="font-display text-[0.95rem] leading-tight font-extrabold">
              {toast.title}
            </p>
          )}
          <p className={toast.title ? 'font-semibold' : undefined}>{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={() => dismiss(toast.id)}
          aria-label="Закрити сповіщення"
          className="grid size-11 shrink-0 place-items-center self-start rounded-full border-[2.5px] border-transparent transition-colors hover:border-ink hover:bg-white"
        >
          <Icon name="close" className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <ToastContext value={api}>
      {children}
      <div
        data-toast-region
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-center gap-3 p-4 sm:left-auto sm:items-end sm:p-6"
      >
        {/* Обидві області існують завжди — тоді нові повідомлення в них надійно оголошуються */}
        <div role="status" className="flex w-full flex-col items-center gap-3 sm:items-end">
          {toasts.filter((toast) => toast.type !== 'error').map(renderToast)}
        </div>
        <div role="alert" className="flex w-full flex-col items-center gap-3 sm:items-end">
          {toasts.filter((toast) => toast.type === 'error').map(renderToast)}
        </div>
      </div>
    </ToastContext>
  );
}

// const toast = useToast(); toast.success('Збережено') / toast.error(...) / toast.info(..., { title })
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast потрібно викликати всередині ToastProvider');
  return context;
}
