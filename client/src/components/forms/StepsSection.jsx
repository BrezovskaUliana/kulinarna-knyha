import { useFormContext } from 'react-hook-form';
import TextArea from '../ui/TextArea.jsx';
import AddRowButton from './AddRowButton.jsx';
import FieldError from './FieldError.jsx';
import FormSection, { ROW_TONES } from './FormSection.jsx';
import RowActions from './RowActions.jsx';
import { emptyStep, MAX_STEPS } from './recipeFormValues.js';
import { useRowList } from './useRowList.js';

// Розділ «03 Кроки»: кожен крок — біла картка з великою кольоровою наліпкою-номером, полем
// опису й кнопками «вище», «нижче», «видалити» (від 640 px вони стоять стовпчиком праворуч)
export default function StepsSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext();
  const { fields, listRef, add, moveRow, removeRow } = useRowList('steps', 'text');

  return (
    <FormSection
      id="recipe-steps-title"
      number={3}
      tone="lime"
      title="Кроки"
      hint="одна дія на крок, і ніхто не заблукає"
    >
      <ol ref={listRef} aria-label="Список кроків" className="flex flex-col gap-4">
        {fields.map((field, index) => {
          const n = index + 1;
          return (
            <li
              key={field.id}
              data-row={field.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-tile border-3 border-ink bg-white p-4 shadow-xs max-sm:gap-x-3 max-sm:p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
            >
              <span
                aria-hidden="true"
                className={`mt-1 grid size-14 -rotate-6 place-items-center rounded-full border-3 border-ink font-display text-[1.35rem] leading-none font-black shadow-sm max-sm:size-11 max-sm:text-lg ${ROW_TONES[index % ROW_TONES.length]}`}
              >
                {n}
              </span>
              <TextArea
                id={`step-${field.id}`}
                label={`Крок ${n}`}
                rows={3}
                required
                placeholder="Що робимо на цьому кроці…"
                error={errors.steps?.[index]?.text?.message}
                {...register(`steps.${index}.text`)}
              />
              <RowActions
                noun="крок"
                n={n}
                isFirst={index === 0}
                isLast={index === fields.length - 1}
                canRemove={fields.length > 1}
                onUp={() => moveRow(index, index - 1, 'up')}
                onDown={() => moveRow(index, index + 1, 'down')}
                onRemove={() => removeRow(index)}
                className="col-start-2 justify-end sm:col-start-3 sm:mt-7 sm:flex-col"
              />
            </li>
          );
        })}
      </ol>

      {errors.steps?.root && <FieldError className="mt-4">{errors.steps.root.message}</FieldError>}

      <AddRowButton
        onClick={() => add(emptyStep())}
        disabled={fields.length >= MAX_STEPS}
        limitNote={`Більше ${MAX_STEPS} кроків додати не можна`}
      >
        Додати крок
      </AddRowButton>
    </FormSection>
  );
}
