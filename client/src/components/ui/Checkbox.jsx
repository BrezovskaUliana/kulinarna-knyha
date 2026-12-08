import Icon from '../icons/Icon.jsx';
import FormField from './FormField.jsx';

// Позначений рядок закреслено товстою кораловою лінією, текст стає блідішим. Текст підпису —
// сусід поля після нього, тож вистачає CSS-варіанта peer-checked
const STRIKE =
  'transition-colors peer-checked:text-ink/70 peer-checked:line-through peer-checked:decoration-coral peer-checked:decoration-3';

// Прапорець із підписом праворуч. Сам квадрат 26px намальований стилями поля; позначений —
// лаймовий і трохи повернутий, а чорна галочка «вистрибує» з пружиною.
// `strike` — закреслювати підпис позначеного рядка (інгредієнти, список покупок)
export default function Checkbox({
  id,
  label,
  hint,
  error,
  strike = false,
  className,
  ref,
  ...rest
}) {
  return (
    <FormField
      id={id}
      label={label}
      hint={hint}
      error={error}
      className={className}
      labelClassName={strike ? STRIKE : ''}
      inline
    >
      {(fieldProps) => (
        <>
          <input
            ref={ref}
            type="checkbox"
            {...rest}
            {...fieldProps}
            className={`peer col-start-1 row-start-1 size-[26px] cursor-pointer appearance-none rounded-[6px] border-3 shadow-xs [transition:background-color_.2s,rotate_.3s_var(--ease-spring)] checked:-rotate-8 checked:bg-lime disabled:cursor-not-allowed disabled:opacity-50 ${error ? 'border-coral bg-coral/10' : 'border-ink bg-white'}`}
          />
          <Icon
            name="check"
            className="pointer-events-none col-start-1 row-start-1 size-4 scale-30 justify-self-center text-ink opacity-0 [transition:opacity_.15s,scale_.3s_var(--ease-spring),rotate_.3s_var(--ease-spring)] peer-checked:-rotate-8 peer-checked:scale-100 peer-checked:opacity-100"
          />
        </>
      )}
    </FormField>
  );
}
