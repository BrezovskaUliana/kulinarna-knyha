import FormField from './FormField.jsx';
import { fieldClass } from './fieldStyles.js';

// Багаторядкове поле з підписом; висоту можна змінювати лише по вертикалі
export default function TextArea({
  id,
  label,
  hint,
  error,
  required,
  className,
  rows = 4,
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
        <textarea
          ref={ref}
          rows={rows}
          {...rest}
          {...fieldProps}
          className={`resize-y py-2.5 leading-relaxed ${fieldClass(error)}`}
        />
      )}
    </FormField>
  );
}
