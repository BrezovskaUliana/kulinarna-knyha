import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import FormField from '../ui/FormField.jsx';
import { fieldClass } from '../ui/fieldStyles.js';

// Поле пароля з кнопкою «Показати пароль»: стан передає aria-pressed, назва кнопки стала, а
// користувач бачить його за іконкою ока. Зона натискання 44 × 44 px. describedBy — id блока вимог
// до пароля, children — сам блок. `ref` — звичайний проп (React 19), тож працює {...register('password')}
export default function PasswordField({
  id,
  label,
  error,
  required,
  describedBy,
  children,
  ref,
  ...rest
}) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField id={id} label={label} error={error} required={required}>
      {(fieldProps) => (
        <>
          <div className="relative">
            <input
              ref={ref}
              {...rest}
              {...fieldProps}
              type={visible ? 'text' : 'password'}
              aria-describedby={
                [fieldProps['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined
              }
              className={`${fieldClass(error)} pr-14`}
            />
            <button
              type="button"
              aria-label="Показати пароль"
              aria-pressed={visible}
              onClick={() => setVisible((shown) => !shown)}
              className="group/eye absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ink"
            >
              <span className="grid size-9 place-items-center rounded-full border-[2.5px] border-transparent transition-colors group-hover/eye:border-ink group-hover/eye:bg-lemon">
                {visible ? (
                  <EyeOff aria-hidden="true" strokeWidth={2.5} className="size-5" />
                ) : (
                  <Eye aria-hidden="true" strokeWidth={2.5} className="size-5" />
                )}
              </span>
            </button>
          </div>
          {children}
        </>
      )}
    </FormField>
  );
}
