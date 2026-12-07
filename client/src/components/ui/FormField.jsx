import { useId } from 'react';
import { CircleExclamationPoint } from 'lucide-react';

// Обгортка поля форми: підпис, позначка обов’язковості, підказка й помилка.
// Дочірній елемент — функція, яка отримує атрибути для самого поля (id, aria-describedby, aria-invalid).
// `inline` — підпис праворуч від поля (для прапорця)
export default function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  inline = false,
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

  const labelNode = (
    <label
      htmlFor={fieldId}
      className={inline ? 'text-[0.9375rem] text-ink' : 'text-sm font-semibold text-ink'}
    >
      {label}
      {required && (
        <span aria-hidden="true" className="ml-0.5 text-primary-strong">
          *
        </span>
      )}
    </label>
  );

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {inline ? (
        <div className="flex items-start gap-3">
          {children(fieldProps)}
          {labelNode}
        </div>
      ) : (
        <>
          {labelNode}
          {children(fieldProps)}
        </>
      )}
      {hint && (
        <p id={hintId} className={`text-[0.8125rem] text-muted ${inline ? 'pl-8' : ''}`}>
          {hint}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className={`flex items-start gap-1.5 text-[0.8125rem] font-medium text-danger-strong ${inline ? 'pl-8' : ''}`}
        >
          <CircleExclamationPoint className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
