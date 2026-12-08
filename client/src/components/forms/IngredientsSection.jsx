import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { UNIT_CODES, UNITS } from '@cookbook/shared';
import Select from '../ui/Select.jsx';
import TextField from '../ui/TextField.jsx';
import AddRowButton from './AddRowButton.jsx';
import FieldError from './FieldError.jsx';
import FormSection, { ROW_TONES } from './FormSection.jsx';
import IngredientCombobox from './IngredientCombobox.jsx';
import RowActions from './RowActions.jsx';
import {
  DEFAULT_UNIT,
  emptyIngredient,
  MAX_INGREDIENTS,
  UNIT_BY_KIND,
} from './recipeFormValues.js';
import { useRowList } from './useRowList.js';

const UNIT_OPTIONS = UNIT_CODES.map((code) => ({ value: code, label: UNITS[code].label }));
const AUTO_UNITS = Object.values(UNIT_BY_KIND);

// Колонки рядка. Від 1000 px без бічної колонки рядок стоїть в один ряд: номер, продукт,
// кількість, одиниця, примітка, кнопки. Від 1240 px поруч бічна колонка з фото, тож рядок
// займає два ряди: продукт, кількість і одиниця, а під ними примітка й кнопки.
// Вужче за 1000 px рядок складається в картку з видимими підписами полів
const COLUMNS =
  'lg:grid-cols-[2rem_minmax(0,2.2fr)_6.5rem_9.5rem_minmax(0,1.4fr)_9rem] xl:grid-cols-[2rem_minmax(0,1fr)_6.5rem_9.5rem]';
// На ширших екранах підписи полів лише для програм зчитування: їх видно в шапці над рядками
const WIDE_LABEL = 'lg:[&>label]:sr-only';

// Підпис поля з номером рядка для програм зчитування: «Кількість, рядок 2»
function rowLabel(text, n) {
  return (
    <>
      {text}
      <span className="sr-only">, рядок {n}</span>
    </>
  );
}

// Розділ «02 Інгредієнти»: рядки з продуктом з довідника, кількістю, одиницею й приміткою.
// Обраний продукт сам підбирає одиницю (г, мл чи шт.), поки людина її не змінювала;
// «за смаком» вимикає й очищає кількість
export default function IngredientsSection() {
  const {
    control,
    register,
    setValue,
    getValues,
    clearErrors,
    formState: { errors },
  } = useFormContext();
  const { fields, listRef, add, moveRow, removeRow } = useRowList('ingredients', 'ingredientId');
  // useWatch лише перемальовує розділ, коли рядки змінюються, а самі значення беремо з форми:
  // після перестановки чи видалення значення з useWatch на один рендер відстає від fields, і рядок
  // на мить отримав би продукт сусіда, а пошук через це стер би набраний текст
  useWatch({ control, name: 'ingredients' });
  const lines = getValues('ingredients');
  const full = fields.length >= MAX_INGREDIENTS;

  // onChange з Controller записує id і, після першого надсилання, одразу перевіряє поле
  function selectIngredient(index, item, onChange) {
    const prefix = `ingredients.${index}`;
    setValue(`${prefix}.name`, item?.name ?? '');
    setValue(`${prefix}.group`, item?.group ?? '');
    onChange(item?.id ?? null);
    // Одиниця йде за продуктом, поки її ставила сама форма: людина одиницю не змінювала,
    // і в полі г, мл чи шт.
    const unitName = `${prefix}.unit`;
    if (item && !getValues(`${prefix}.unitChosen`) && AUTO_UNITS.includes(getValues(unitName))) {
      setValue(unitName, UNIT_BY_KIND[item.unitKind] ?? DEFAULT_UNIT);
    }
  }

  // onChange спрацьовує лише тоді, коли одиницю змінила людина, а не setValue
  function unitField(index) {
    const quantityName = `ingredients.${index}.quantity`;
    return register(`ingredients.${index}.unit`, {
      onChange: (event) => {
        setValue(`ingredients.${index}.unitChosen`, true);
        if (event.target.value !== 'to_taste') return;
        setValue(quantityName, '');
        clearErrors(quantityName);
      },
    });
  }

  return (
    <FormSection
      id="recipe-ingredients-title"
      number={2}
      tone="pink"
      title="Інгредієнти"
      hint="з грамами, а калорії порахуємо самі"
    >
      {/* Шапка колонок для очей; програми зчитування чують підписи самих полів */}
      <div
        aria-hidden="true"
        className={`mb-2 hidden gap-x-2.5 px-[15px] text-sm font-bold text-ink-soft lg:grid ${COLUMNS}`}
      >
        <span />
        <span>Продукт</span>
        <span>Кількість</span>
        <span>Одиниця</span>
        <span className="xl:hidden">Примітка</span>
      </div>

      <ol ref={listRef} aria-label="Список інгредієнтів" className="flex flex-col gap-5 lg:gap-3">
        {fields.map((field, index) => {
          const n = index + 1;
          const line = lines[index];
          const toTaste = line.unit === 'to_taste';
          const rowErrors = errors.ingredients?.[index];

          return (
            // Відкритий список підказок має лягти поверх наступних рядків
            <li
              key={field.id}
              data-row={field.id}
              className={`relative grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-start gap-3 rounded-tile border-3 border-ink bg-white p-3 pl-5 shadow-xs focus-within:z-30 lg:gap-x-2.5 lg:p-3 ${COLUMNS}`}
            >
              <span
                aria-hidden="true"
                className={`absolute -top-4 -left-4 grid size-8 place-items-center rounded-full border-3 border-ink font-display text-[0.85rem] leading-none font-black shadow-xs lg:static lg:mt-2 ${ROW_TONES[index % ROW_TONES.length]}`}
              >
                {n}
              </span>

              <Controller
                control={control}
                name={`ingredients.${index}.ingredientId`}
                render={({ field: { ref, onChange }, fieldState }) => (
                  <IngredientCombobox
                    ref={ref}
                    id={`ingredient-${field.id}`}
                    label={`Інгредієнт ${n}`}
                    value={
                      line.ingredientId
                        ? { id: line.ingredientId, name: line.name, group: line.group }
                        : null
                    }
                    onSelect={(item) => selectIngredient(index, item, onChange)}
                    error={fieldState.error?.message}
                    required
                    className={`col-span-2 lg:col-span-1 ${WIDE_LABEL}`}
                  />
                )}
              />

              <TextField
                id={`quantity-${field.id}`}
                type="number"
                inputMode="decimal"
                step="any"
                min={0}
                label={rowLabel('Кількість', n)}
                placeholder={toTaste ? '—' : undefined}
                disabled={toTaste}
                error={rowErrors?.quantity?.message}
                className={WIDE_LABEL}
                {...register(`ingredients.${index}.quantity`)}
              />

              <Select
                id={`unit-${field.id}`}
                label={rowLabel('Одиниця', n)}
                options={UNIT_OPTIONS}
                error={rowErrors?.unit?.message}
                className={WIDE_LABEL}
                {...unitField(index)}
              />

              <TextField
                id={`note-${field.id}`}
                label={rowLabel('Примітка', n)}
                placeholder="дрібно нарізати"
                autoComplete="off"
                error={rowErrors?.note?.message}
                className={`col-span-2 lg:col-span-1 xl:col-span-2 xl:col-start-2 ${WIDE_LABEL}`}
                {...register(`ingredients.${index}.note`)}
              />

              <RowActions
                noun="інгредієнт"
                n={n}
                isFirst={index === 0}
                isLast={index === fields.length - 1}
                canRemove={fields.length > 1}
                onUp={() => moveRow(index, index - 1, 'up')}
                onDown={() => moveRow(index, index + 1, 'down')}
                onRemove={() => removeRow(index)}
                className="col-span-2 justify-end lg:col-span-1 lg:mt-0.5 xl:col-start-4"
              />
            </li>
          );
        })}
      </ol>

      {errors.ingredients?.root && (
        <FieldError className="mt-4">{errors.ingredients.root.message}</FieldError>
      )}

      <AddRowButton
        onClick={() => add(emptyIngredient())}
        disabled={full}
        limitNote={`Більше ${MAX_INGREDIENTS} інгредієнтів додати не можна`}
      >
        Додати інгредієнт
      </AddRowButton>
    </FormSection>
  );
}
