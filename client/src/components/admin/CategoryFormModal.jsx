import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { categorySchema, normalizeText } from '@cookbook/shared';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import TextArea from '../ui/TextArea.jsx';
import TextField from '../ui/TextField.jsx';
import { createCategory, updateCategory } from '../../services/categories.js';

// Поля форми; лише сюди можна прикріпити помилку сервера
const FIELDS = ['name', 'slug', 'description', 'sortOrder'];

const isBlank = (value) => String(value).trim() === '';

// Значення полів (текст) → дані для categorySchema.
// Порожня назва — undefined, тоді схема пише «Заповніть поле».
// Порожній slug схема сама вважає непереданим, і сервер складає адресу з назви.
// Порожній опис — null: при редагуванні сервер стирає старий опис.
// Порожній порядок — undefined: нова категорія стане останньою, а в наявної він не зміниться
function toCategoryInput(values) {
  return {
    name: isBlank(values.name) ? undefined : values.name,
    slug: values.slug,
    description: isBlank(values.description) ? null : values.description,
    sortOrder: isBlank(values.sortOrder) ? undefined : Number(values.sortOrder),
  };
}

// Перевірка тією самою схемою, що й на сервері; handleSubmit отримує вже перевірені дані
const validateInput = zodResolver(categorySchema);
function resolver(values, context, options) {
  return validateInput(toCategoryInput(values), context, options);
}

function toFormValues(category) {
  return {
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    description: category?.description ?? '',
    sortOrder: category ? String(category.sortOrder) : '',
  };
}

// Сервер відповідає NAME_TAKEN і тоді, коли зайнята назва, і тоді, коли зайнята адреса (slug).
// Яке саме поле винне, видно зі списку категорій, який уже завантажила вкладка
function describeConflict(input, categories, exceptId) {
  const wanted = normalizeText(input.name);
  const others = categories.filter((item) => item.id !== exceptId);
  if (others.some((item) => normalizeText(item.name) === wanted)) {
    return { field: 'name', message: 'Категорія з такою назвою вже існує' };
  }
  return {
    field: 'slug',
    message: input.slug
      ? 'Ця адреса вже зайнята іншою категорією'
      : 'Адреса з цієї назви вже зайнята, вкажіть slug вручну',
  };
}

// Вікно створення (category — null) або редагування категорії. categories — усі категорії
// вкладки, щоб зрозуміти, на яке поле лягає конфлікт 409. Помилки 422 — під своїми полями,
// решта — у повідомлення вікна. onSaved(saved) — дані збережено
export default function CategoryFormModal({ category, categories, onClose, onSaved }) {
  const formId = useId();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver, defaultValues: toFormValues(category) });

  function showServerError(error, input) {
    if (error.code === 'NAME_TAKEN') {
      const { field, message } = describeConflict(input, categories, category?.id);
      setError(field, { type: 'server', message }, { shouldFocus: true });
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
      const saved = category
        ? await updateCategory(category.id, input)
        : await createCategory(input);
      onSaved(saved);
    } catch (error) {
      showServerError(error, input);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={category ? `Редагувати «${category.name}»` : 'Нова категорія'}
      error={serverError}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" form={formId} variant="success" loading={isSubmitting}>
            {category ? 'Зберегти зміни' : 'Додати категорію'}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-5">
        <TextField
          label="Назва"
          required
          autoComplete="off"
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="Slug"
          hint="якщо порожньо, створимо з назви"
          autoComplete="off"
          spellCheck={false}
          error={errors.slug?.message}
          {...register('slug')}
        />
        <TextArea
          label="Опис"
          rows={3}
          hint="до 500 символів"
          error={errors.description?.message}
          {...register('description')}
        />
        <TextField
          label="Порядок"
          inputMode="numeric"
          autoComplete="off"
          hint={
            category
              ? 'менше число — вище в списку'
              : 'менше число — вище в списку; якщо порожньо, категорія стане останньою'
          }
          error={errors.sortOrder?.message}
          {...register('sortOrder')}
          className="sm:max-w-60"
        />
      </form>
    </Modal>
  );
}
