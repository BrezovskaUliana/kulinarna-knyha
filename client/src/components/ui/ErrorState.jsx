import { RotateCcw, TriangleExclamationPoint } from 'lucide-react';
import Button from './Button.jsx';

// Стан помилки на місці вмісту; `onRetry` додає кнопку повтору, `action` — довільну дію
export default function ErrorState({
  title = 'Щось пішло не так',
  message = 'Не вдалося завантажити дані. Перевірте з’єднання та спробуйте ще раз.',
  onRetry,
  action,
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl bg-surface px-6 py-12 text-center shadow-card ring-1 ring-line sm:px-10">
      <span className="mb-5 grid size-16 place-items-center rounded-full bg-danger-soft text-danger-strong">
        <TriangleExclamationPoint className="size-7" strokeWidth={1.75} />
      </span>
      <div role="alert">
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-2 text-ink-soft">{message}</p>
      </div>
      {(onRetry || action) && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              <RotateCcw className="size-4" />
              Спробувати ще раз
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
