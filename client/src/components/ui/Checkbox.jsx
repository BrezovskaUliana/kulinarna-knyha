import { Check } from 'lucide-react';
import FormField from './FormField.jsx';

// Прапорець із підписом праворуч. Сам квадрат намальований стилями, галочка — іконкою поверх нього
export default function Checkbox({ id, label, hint, error, className, ref, ...rest }) {
  return (
    <FormField id={id} label={label} hint={hint} error={error} className={className} inline>
      {(fieldProps) => (
        <span className="mt-0.5 grid shrink-0 place-items-center">
          <input
            ref={ref}
            type="checkbox"
            {...rest}
            {...fieldProps}
            className={`peer col-start-1 row-start-1 size-5 cursor-pointer appearance-none rounded-md border bg-surface transition-colors checked:border-primary checked:bg-primary disabled:cursor-not-allowed disabled:opacity-55 ${error ? 'border-danger' : 'border-line-strong'}`}
          />
          <Check
            strokeWidth={3}
            className="pointer-events-none col-start-1 row-start-1 size-3.5 text-white opacity-0 peer-checked:opacity-100"
          />
        </span>
      )}
    </FormField>
  );
}
