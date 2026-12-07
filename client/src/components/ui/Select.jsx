import { ChevronDown } from 'lucide-react';
import FormField from './FormField.jsx';
import { fieldClass } from './fieldStyles.js';

// Випадний список: options = [{ value, label }], `placeholder` — перший порожній варіант
export default function Select({
  id,
  label,
  hint,
  error,
  required,
  className,
  options = [],
  placeholder,
  ref,
  ...rest
}) {
  return (
    <FormField
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={className}
    >
      {(fieldProps) => (
        <div className="relative">
          <select
            ref={ref}
            {...rest}
            {...fieldProps}
            className={`h-11 cursor-pointer appearance-none pr-10 ${fieldClass(error)}`}
          >
            {placeholder !== undefined && <option value="">{placeholder}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-soft" />
        </div>
      )}
    </FormField>
  );
}
