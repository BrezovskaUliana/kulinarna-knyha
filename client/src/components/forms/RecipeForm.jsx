import { useEffect, useRef, useState } from 'react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { recipeInputSchema } from '@cookbook/shared';
import { createRecipe, updateRecipe } from '../../services/recipes.js';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import { useToast } from '../ui/Toast.jsx';
import BasicsSection from './BasicsSection.jsx';
import FormChecklist from './FormChecklist.jsx';
import FormSection from './FormSection.jsx';
import IngredientsSection from './IngredientsSection.jsx';
import PhotoUpload from './PhotoUpload.jsx';
import StepsSection from './StepsSection.jsx';
import { emptyRecipeValues, recipeToValues, toRecipeInput } from './recipeFormValues.js';

// Перевірка тією самою схемою, що й на сервері. Поля форми тримають набраний текст, тож спершу
// toRecipeInput перетворює його на числа й «не заповнено». Після успішної перевірки handleSubmit
// отримує дані зі схеми: без name і group рядків, з null у кількості «за смаком»
const validateInput = zodResolver(recipeInputSchema);
function resolver(values, context, options) {
  return validateInput(toRecipeInput(values), context, options);
}

// Підсумок збереження за статусом, який повернув сервер. Рецепт користувача йде на модерацію;
// адміністратор, що поправив рецепт на модерації чи відхилений, просто зберіг зміни. Так само
// зберіг зміни адміністратор, який поправив уже опублікований рецепт
function savedMessage(status, isAdmin, wasPublished) {
  if (status === 'PUBLISHED') return wasPublished ? 'Зміни збережено' : 'Рецепт опубліковано';
  if (status === 'PENDING' && !isAdmin) return 'Рецепт надіслано на модерацію';
  return 'Зміни збережено';
}

// Поле, яке є у формі: значення — рядок, число, null або список (а не рядок-об’єкт цілком)
function isFormField(value) {
  return (
    value !== undefined && (value === null || typeof value !== 'object' || Array.isArray(value))
  );
}

// Повідомлення на всю ширину форми: біла картка з кораловою тінню і знаком оклику
function FormAlert({ title, children, ref }) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className="mb-10 flex items-start gap-4 rounded-tile border-3 border-ink bg-white p-4 shadow-md shadow-coral sm:p-5"
    >
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full border-3 border-ink bg-coral font-display text-xl leading-none font-black"
      >
        !
      </span>
      <div className="min-w-0 pt-1">
        <p className="font-display text-[1.05rem] leading-tight font-extrabold">{title}</p>
        {children}
      </div>
    </div>
  );
}

// Форма рецепта: створення (recipe — null) або редагування. Чотири розділи-картки, праворуч
// від 1240 px — фото, чек-лист і кнопки, що прилипають під шапкою; вужче все стоїть однією
// колонкою, кнопки в кінці. Помилки сервера 422 лягають на свої поля (ingredients.0.ingredientId —
// на продукт першого рядка), решта — у повідомлення вгорі форми
export default function RecipeForm({ recipe, categories, isAdmin, backTo }) {
  const navigate = useNavigate();
  const toast = useToast();
  const methods = useForm({
    resolver,
    defaultValues: recipe ? recipeToValues(recipe) : emptyRecipeValues(),
  });
  const {
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting, isSubmitted },
  } = methods;
  const [uploading, setUploading] = useState(false);
  // Помилка сервера, якої не прив’язати до поля: { message, details, focus }
  const [serverAlert, setServerAlert] = useState(null);
  const alertRef = useRef(null);

  // Повідомлення про помилку сервера з’являється вгорі форми, а кнопка надсилання може бути
  // далеко внизу: переводимо фокус на повідомлення, і сторінка прокручується до нього
  useEffect(() => {
    if (serverAlert?.focus) alertRef.current?.focus();
  }, [serverAlert]);

  function showServerError(error) {
    const unplaced = [];
    let focused = false;
    if (error.code === 'VALIDATION_ERROR' && Array.isArray(error.details)) {
      for (const { path, message } of error.details) {
        const value = path ? getValues(path) : undefined;
        if (!isFormField(value)) {
          unplaced.push(message);
          continue;
        }
        // Помилка цілого списку («Додайте хоча б один крок») стоїть під списком, як і з форми
        const list = Array.isArray(value);
        setError(
          list ? `${path}.root` : path,
          { type: 'server', message },
          { shouldFocus: !focused && !list },
        );
        if (!list) focused = true;
      }
      if (unplaced.length === 0) return;
    }
    setServerAlert({ message: error.message, details: unplaced, focus: !focused });
  }

  async function save(input) {
    setServerAlert(null);
    try {
      const saved = recipe ? await updateRecipe(recipe.id, input) : await createRecipe(input);
      toast.success(savedMessage(saved.status, isAdmin, recipe?.status === 'PUBLISHED'));
      // replace: кнопка «Назад» не поверне до вже надісланої форми
      navigate(`/recipes/${saved.slug}`, { replace: true });
    } catch (error) {
      showServerError(error);
    }
  }

  let submitLabel = isAdmin ? 'Опублікувати' : 'Надіслати на модерацію';
  let submitNote = isAdmin
    ? 'рецепт адміністратора одразу з’явиться в каталозі'
    : 'модератор перегляне рецепт, і він з’явиться в каталозі';
  if (recipe) {
    submitLabel = 'Зберегти зміни';
    submitNote = isAdmin
      ? 'статус рецепта не зміниться'
      : 'після перевірки модератором рецепт з’явиться в каталозі';
  }

  let alert = null;
  if (serverAlert) {
    alert = (
      <FormAlert ref={alertRef} title="Не вдалося зберегти рецепт">
        <p className="mt-1">{serverAlert.message}</p>
        {serverAlert.details.length > 0 && (
          <ul className="mt-2 list-disc pl-5">
            {serverAlert.details.map((detail, index) => (
              <li key={index}>{detail}</li>
            ))}
          </ul>
        )}
      </FormAlert>
    );
  } else if (isSubmitted && Object.keys(errors).length > 0) {
    alert = (
      <FormAlert title="Перевір позначені поля">
        <p className="mt-1">Під кожним із них написано, що треба виправити.</p>
      </FormAlert>
    );
  }

  return (
    <FormProvider {...methods}>
      <form
        noValidate
        aria-labelledby="recipe-form-title"
        onSubmit={handleSubmit(save, () => setServerAlert(null))}
      >
        <div role="alert">{alert}</div>

        <div className="grid gap-10 max-sm:gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex min-w-0 flex-col gap-10 max-sm:gap-8">
            {recipe && !isAdmin && (
              <div
                role="note"
                className="flex items-start gap-4 rounded-tile border-3 border-ink bg-apricot p-4 shadow-sm sm:p-5"
              >
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full border-3 border-ink bg-white"
                >
                  <Icon name="clock" className="size-5" />
                </span>
                <div className="min-w-0 pt-1.5 font-semibold">
                  {/* З каталогу зникає лише опублікований рецепт: інших там і не було. Рецепт
                      на модерації нікуди не йде, а лишається в черзі */}
                  <p>
                    {recipe.status === 'PUBLISHED'
                      ? 'Після збереження рецепт знову піде на модерацію і зникне з каталогу, доки адміністратор його не перевірить.'
                      : recipe.status === 'PENDING'
                        ? 'Після збереження рецепт залишиться на модерації, доки адміністратор його не перевірить.'
                        : 'Після збереження рецепт знову піде на модерацію.'}
                  </p>
                  {recipe.status === 'REJECTED' && recipe.rejectReason && (
                    <p className="mt-2 font-medium">
                      <span className="font-bold">Причина відхилення:</span> {recipe.rejectReason}
                    </p>
                  )}
                </div>
              </div>
            )}
            <BasicsSection categories={categories} />
            <IngredientsSection />
            <StepsSection />
          </div>

          <div className="flex min-w-0 flex-col gap-10 max-sm:gap-8">
            <FormSection
              id="recipe-photo-title"
              number={4}
              tone="sky"
              title="Фото"
              hint="апетитне фото — половина успіху"
            >
              <Controller
                control={control}
                name="imageUrl"
                render={({ field, fieldState }) => (
                  <PhotoUpload
                    id="recipe-photo"
                    value={field.value}
                    onChange={field.onChange}
                    onUploadingChange={setUploading}
                    error={fieldState.error?.message}
                  />
                )}
              />
            </FormSection>

            {/* Чек-лист і кнопки прилипають під шапкою, поки поруч гортаються розділи */}
            <div className="flex flex-col gap-8 xl:sticky xl:top-[calc(var(--header-h)_+_24px)]">
              <FormChecklist />
              <div className="flex flex-col gap-3">
                <Button
                  type="submit"
                  variant="success"
                  size="lg"
                  loading={isSubmitting}
                  disabled={uploading}
                  className="w-full text-center max-sm:whitespace-normal"
                >
                  {submitLabel}
                </Button>
                {uploading && (
                  <p className="text-center text-sm font-semibold">
                    Зачекай, фото ще завантажується
                  </p>
                )}
                <Button variant="ghost" to={backTo} className="w-full">
                  Скасувати
                </Button>
                <p className="mt-1 flex -rotate-1 items-center justify-center gap-2 text-center font-hand text-[1.35rem] leading-[1.05] font-bold">
                  <Icon
                    name="sparkle"
                    className="size-5 shrink-0 fill-pink stroke-ink stroke-[1.5px]"
                  />
                  {submitNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
