import { useId } from 'react';
import { CircleExclamationPoint } from 'lucide-react';

// Обгортка поля форми: підпис, позначка обов’язковості, підказка й помилка.
// Дочірній елемент — функція, яка отримує атрибути для самого поля (id, aria-describedby, aria-invalid).
// `inline` — підпис праворуч від поля (для прапорця); `labelClassName` — додаткові класи тексту підпису
export default function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  inline = false,
  labelClassName = '',
  className = '',
  children,
}) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  const fieldProps = {
    id: fieldId,
    'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') || undefined,
    'aria-invalid': error ? true : undefined,
    'aria-required': required || undefined,
  };

  const labelText = (
    <>
      {label}
      {required && (
        <span aria-hidden="true" className="ml-0.5">
          *
        </span>
      )}
    </>
  );

  // Підказку й помилку прапорця вирівнюємо під текстом підпису: квадрат 26px + проміжок 12px
  const indent = inline ? 'pl-[38px]' : '';

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {inline ? (
        // Підпис обгортає прапорець, тож увесь рядок (щонайменше 44px заввишки) — одна зона
        // натискання. Поле стоїть у першій колонці сітки, текст підпису — у другій
        <label
          htmlFor={fieldId}
          className="grid min-h-11 cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 text-ink has-disabled:cursor-not-allowed"
        >
          {children(fieldProps)}
          <span
            className={`col-start-2 row-start-1 text-[1.03rem] leading-[1.3] font-[650] ${labelClassName}`}
          >
            {labelText}
          </span>
        </label>
      ) : (
        <>
          <label
            htmlFor={fieldId}
            className={`text-[0.95rem] leading-snug font-bold text-ink ${labelClassName}`}
          >
            {labelText}
          </label>
          {children(fieldProps)}
        </>
      )}
      {hint && (
        <p id={hintId} className={`text-sm text-ink-soft ${indent}`}>
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className={`flex items-start gap-1.5 text-sm font-semibold text-ink ${indent}`}
        >
          <CircleExclamationPoint
            strokeWidth={2.5}
            className="mt-px size-4 shrink-0 fill-coral text-ink"
          />
          {error}
        </p>
      )}
    </div>
  );
}
