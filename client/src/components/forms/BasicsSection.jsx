import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { formatMinutes } from '../../utils/format.js';
import Sticker from '../decor/Sticker.jsx';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import FormField from '../ui/FormField.jsx';
import Select from '../ui/Select.jsx';
import Stepper from '../ui/Stepper.jsx';
import TextArea from '../ui/TextArea.jsx';
import TextField from '../ui/TextField.jsx';
import { fieldClass } from '../ui/fieldStyles.js';
import DifficultyPicker from './DifficultyPicker.jsx';
import FieldError from './FieldError.jsx';
import FormSection from './FormSection.jsx';

// Загальний час, коли обидва поля заповнені невід’ємними числами; інакше null
function totalMinutes(prep, cook) {
  const values = [prep, cook].map((value) => (String(value).trim() === '' ? NaN : Number(value)));
  return values.every((value) => Number.isFinite(value) && value >= 0)
    ? values[0] + values[1]
    : null;
}

// Поле з хвилинами: ціле число, праворуч у полі позначка «хв». Програми зчитування чують
// одиницю з підпису («Підготовка, хвилин»), тож позначку від них сховано
function MinutesField({ id, label, error, ref, ...rest }) {
  return (
    <FormField
      id={id}
      label={
        <>
          {label}
          <span className="sr-only">, хвилин</span>
        </>
      }
      error={error}
      required
    >
      {(fieldProps) => (
        <div className="relative">
          <input
            ref={ref}
            type="number"
            inputMode="numeric"
            min={0}
            max={1440}
            step={1}
            {...rest}
            {...fieldProps}
            className={`pr-14 ${fieldClass(error)}`}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 font-display text-sm font-bold text-ink-soft"
          >
            хв
          </span>
        </div>
      )}
    </FormField>
  );
}

// Розділ «01 Основне»: назва, опис з лічильником символів, категорія, складність, порції
// й час. Коли обидва часи заповнені, з’являється наліпка із загальним часом
export default function BasicsSection({ categories }) {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext();
  const [description, prep, cook] = useWatch({
    control,
    name: ['description', 'prepMinutes', 'cookMinutes'],
  });
  const total = totalMinutes(prep, cook);
  const categoryOptions = categories.map((category) => ({
    value: String(category.id),
    label: category.name,
  }));

  return (
    <FormSection
      id="recipe-basics-title"
      number={1}
      tone="lemon"
      title="Основне"
      hint="назва, від якої одразу захочеться їсти"
      decor={<Tape tone="sky" className="-top-4 right-[12%] rotate-4" />}
    >
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <TextField
          id="recipe-title"
          label="Назва"
          required
          autoComplete="off"
          placeholder="Наприклад, сирники з родзинками"
          error={errors.title?.message}
          className="sm:col-span-2"
          {...register('title')}
        />
        <TextArea
          id="recipe-description"
          label="Опис"
          rows={4}
          placeholder="Чим смакує страва, з чим її подавати, звідки рецепт"
          hint={`${description.length} / 2000`}
          error={errors.description?.message}
          className="sm:col-span-2"
          {...register('description')}
        />
        <Select
          id="recipe-category"
          label="Категорія"
          required
          placeholder="Оберіть категорію"
          options={categoryOptions}
          error={errors.categoryId?.message}
          {...register('categoryId')}
        />
        <DifficultyPicker />

        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:col-span-2 md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]">
          <Controller
            control={control}
            name="servings"
            render={({ field, fieldState }) => (
              <div className="col-span-2 flex flex-col gap-1.5 md:col-span-1">
                {/* Групу лічильника називає його власний підпис «Кількість порцій» */}
                <span aria-hidden="true" className="text-[0.95rem] leading-snug font-bold text-ink">
                  Порції
                </span>
                <Stepper value={field.value} onChange={field.onChange} />
                {fieldState.error && <FieldError>{fieldState.error.message}</FieldError>}
              </div>
            )}
          />
          <MinutesField
            id="recipe-prep"
            label="Підготовка"
            error={errors.prepMinutes?.message}
            {...register('prepMinutes')}
          />
          <MinutesField
            id="recipe-cook"
            label="Приготування"
            error={errors.cookMinutes?.message}
            {...register('cookMinutes')}
          />
        </div>

        {total !== null && (
          <div className="flex justify-end sm:col-span-2">
            <Sticker tone="lime" rotate={-2}>
              <Icon name="clock" className="size-[1.1em] shrink-0" />
              Разом: {formatMinutes(total)}
            </Sticker>
          </div>
        )}
      </div>
    </FormSection>
  );
}
