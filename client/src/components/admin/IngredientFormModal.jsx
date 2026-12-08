import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PRODUCT_GROUPS, UNIT_KINDS, UNIT_KIND_LABELS, ingredientSchema } from '@cookbook/shared';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import Select from '../ui/Select.jsx';
import TextField from '../ui/TextField.jsx';
import { createIngredient, updateIngredient } from '../../services/ingredients.js';

// Підписи в shared написані з малої літери (їх вставляють у речення), у списку — з великої
const capitalize = (label) => label.charAt(0).toUpperCase() + label.slice(1);

// Групи продуктів для списків вибору (і у формі, і у фільтрі вкладки)
export const GROUP_OPTIONS = PRODUCT_GROUPS.map(({ code, label }) => ({
  value: code,
  label: capitalize(label),
}));

const UNIT_OPTIONS = Object.values(UNIT_KINDS).map((kind) => ({
  value: kind,
  label: capitalize(UNIT_KIND_LABELS[kind]),
}));

// Поля форми; лише сюди можна прикріпити помилку сервера
const FIELDS = [
  'name',
  'group',
  'unitKind',
  'kcal',
  'protein',
  'fat',
  'carbs',
  'densityGPerMl',
  'gramsPerPiece',
];

const isBlank = (value) => String(value).trim() === '';

// Числа набирають у текстовому полі, тож «1,5» і «1.5» — те саме. Нечислове значення дає NaN,
// і схема показує свою помилку замість того, щоб поле мовчки вважалося порожнім
const toNumber = (value) => Number(String(value).trim().replace(',', '.'));

// Значення полів (текст) → дані для ingredientSchema. Незаповнене обов’язкове поле стає
// undefined, тоді схема пише «Заповніть поле», «Оберіть групу продуктів» чи «Вкажіть число…».
// Незаповнене необов’язкове число стає null — «значення немає»: при редагуванні сервер
// стирає старе значення, а не залишає його
function toIngredientInput(values) {
  const required = (value) => (isBlank(value) ? undefined : toNumber(value));
  const optional = (value) => (isBlank(value) ? null : toNumber(value));
  return {
    name: isBlank(values.name) ? undefined : values.name,
    group: values.group || undefined,
    unitKind: values.unitKind || undefined,
    kcal: required(values.kcal),
    protein: required(values.protein),
    fat: required(values.fat),
    carbs: required(values.carbs),
    densityGPerMl: optional(values.densityGPerMl),
    gramsPerPiece: optional(values.gramsPerPiece),
  };
}

// Перевірка тією самою схемою, що й на сервері; handleSubmit отримує вже перевірені дані
const validateInput = zodResolver(ingredientSchema);
function resolver(values, context, options) {
  return validateInput(toIngredientInput(values), context, options);
}

// Інгредієнт з довідника → значення полів; дробові числа показуємо з комою, як у таблиці
function toFormValues(ingredient) {
  return Object.fromEntries(
    FIELDS.map((field) => {
      const value = ingredient?.[field] ?? '';
      return [field, typeof value === 'number' ? String(value).replace('.', ',') : value];
    }),
  );
}

// Числове поле: на телефоні відкривається цифрова клавіатура з комою
const NUMBER_PROPS = { inputMode: 'decimal', autoComplete: 'off' };

// Рамка групи полів з підписом-наліпкою на лінії рамки
const FIELDSET =
  'min-w-0 rounded-tile border-3 border-ink bg-white px-5 pt-3 pb-5 shadow-xs max-sm:px-4';
const LEGEND =
  'rounded-tag border-[2.5px] border-ink px-3 py-1 font-display text-[0.92rem] leading-tight font-extrabold shadow-xs max-sm:text-[0.84rem]';

// Вікно створення (ingredient — null) або редагування інгредієнта довідника.
// Помилки сервера лягають на свої поля: 409 NAME_TAKEN — на «Назву», 422 — за шляхом поля;
// решта — у повідомлення вікна. Вікно монтується лише на час відкриття, тож форма щоразу
// починається з даних обраного інгредієнта. onSaved(saved) — дані збережено
export default function IngredientFormModal({ ingredient, onClose, onSaved }) {
  const formId = useId();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver, defaultValues: toFormValues(ingredient) });

  function showServerError(error) {
    if (error.code === 'NAME_TAKEN') {
      setError('name', { type: 'server', message: error.message }, { shouldFocus: true });
      return;
    }
    const details = (error.code === 'VALIDATION_ERROR' && error.details) || [];
    const placed = details.filter(({ path }) => FIELDS.includes(path));
    placed.forEach(({ path, message }, index) => {
      setError(path, { type: 'server', message }, { shouldFocus: index === 0 });
    });
    if (placed.length === 0 || placed.length < details.length) setServerError(error.message);
  }

  async function save(input) {
    setServerError(null);
    try {
      const saved = ingredient
        ? await updateIngredient(ingredient.id, input)
        : await createIngredient(input);
      onSaved(saved);
    } catch (error) {
      showServerError(error);
    }
  }

  const numberField = (name, label, { required = false, hint } = {}) => (
    <TextField
      label={label}
      hint={hint}
      required={required}
      error={errors[name]?.message}
      {...NUMBER_PROPS}
      {...register(name)}
    />
  );

  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={ingredient ? `Редагувати «${ingredient.name}»` : 'Новий інгредієнт'}
      error={serverError}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" form={formId} variant="success" loading={isSubmitting}>
            {ingredient ? 'Зберегти зміни' : 'Додати інгредієнт'}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-6">
        <TextField
          label="Назва"
          required
          autoComplete="off"
          error={errors.name?.message}
          {...register('name')}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Група"
            required
            placeholder="Оберіть групу"
            options={GROUP_OPTIONS}
            error={errors.group?.message}
            {...register('group')}
          />
          <Select
            label="Спосіб вимірювання"
            required
            placeholder="Оберіть спосіб"
            options={UNIT_OPTIONS}
            error={errors.unitKind?.message}
            {...register('unitKind')}
          />
        </div>

        <fieldset className={FIELDSET}>
          <legend className={`${LEGEND} bg-lemon`}>Харчова цінність на 100 г</legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {numberField('kcal', 'Калорійність (ккал)', { required: true })}
            {numberField('protein', 'Білки (г)', { required: true })}
            {numberField('fat', 'Жири (г)', { required: true })}
            {numberField('carbs', 'Вуглеводи (г)', { required: true })}
          </div>
        </fieldset>

        <fieldset className={FIELDSET}>
          <legend className={`${LEGEND} bg-sky`}>Для перерахунку одиниць</legend>
          <p className="mt-2 text-sm text-ink-soft">
            Необов’язково. Без цих чисел мілілітри, ложки й штуки в рецепті не перерахуються в
            грами, і калорійність страви буде неповною.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {numberField('densityGPerMl', 'Густина (г/мл)', {
              hint: 'для рідин: скільки важить 1 мл',
            })}
            {numberField('gramsPerPiece', 'Маса однієї штуки (г)', {
              hint: 'для штучних продуктів',
            })}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
