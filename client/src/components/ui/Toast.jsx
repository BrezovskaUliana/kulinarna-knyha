import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CircleExclamationPoint, CircleCheck, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const AUTO_DISMISS_MS = 5000;
const MAX_TOASTS = 4;
const ICONS = { success: CircleCheck, error: CircleExclamationPoint, info: Info };
const ICON_COLORS = {
  success: 'text-sage-soft',
  error: 'text-danger-soft',
  info: 'text-saffron-soft',
};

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

  function renderToast(toast) {
    const Icon = ICONS[toast.type];
    // Кільце кольору паперу (40 %) відділяє темну картку від темного підвалу,
    // а на світлому тлі його не видно
    return (
      <div
        key={toast.id}
        className="surface-ink pointer-events-auto flex w-full items-start gap-3 rounded-2xl px-4 py-3.5 shadow-pop ring-1 ring-paper/40 motion-safe:animate-toast-in sm:w-96"
      >
        <Icon className={`mt-0.5 size-5 shrink-0 ${ICON_COLORS[toast.type]}`} />
        <div className="min-w-0 flex-1 text-sm leading-relaxed">
          {toast.title && <p className="font-semibold">{toast.title}</p>}
          <p className={toast.title ? 'text-cream-muted' : undefined}>{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={() => dismiss(toast.id)}
          aria-label="Закрити сповіщення"
          className="-my-1 -mr-1.5 grid size-8 shrink-0 place-items-center rounded-full text-cream-muted transition-colors hover:bg-white/10 hover:text-paper"
        >
          <X className="size-4" />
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
