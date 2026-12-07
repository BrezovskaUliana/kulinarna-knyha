import FormField from './FormField.jsx';
import { fieldClass } from './fieldStyles.js';

// Текстове поле з підписом. `ref` — звичайний проп (React 19), тому працює {...register('name')}
export default function TextField({ id, label, hint, error, required, className, ref, ...rest }) {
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
        <input
          ref={ref}
          type="text"
          {...rest}
          {...fieldProps}
          className={`h-11 ${fieldClass(error)}`}
        />
      )}
    </FormField>
  );
}
