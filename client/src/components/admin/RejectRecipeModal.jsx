import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RECIPE_STATUS, moderationSchema } from '@cookbook/shared';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import TextArea from '../ui/TextArea.jsx';
import { setRecipeStatus } from '../../services/admin.js';

// Вікно відхилення рецепта з обов’язковою причиною. Форму перевіряє та сама схема, що й сервер
// (moderationSchema): статус тут завжди REJECTED, тож причина коротша за 3 символи не пройде,
// і запит не надсилається. Помилку сервера показує саме вікно (тост під ним не видно).
// Вікно монтується лише на час відкриття, тож форма щоразу починається з порожнього поля.
// onRejected(recipe) — рецепт відхилено, вікно можна закривати
export default function RejectRecipeModal({ recipe, onClose, onRejected }) {
  const formId = useId();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(moderationSchema),
    defaultValues: { status: RECIPE_STATUS.REJECTED, reason: '' },
  });

  // values — уже перевірені схемою дані: { status: 'REJECTED', reason } без пробілів по краях
  async function submit(values) {
    setServerError(null);
    try {
      await setRecipeStatus(recipe.id, values);
      onRejected(recipe);
    } catch (error) {
      setServerError(error.message);
    }
  }

  // Опублікований рецепт зникне з каталогу, а той, що чекає, просто туди не потрапить
  const consequence =
    recipe.status === RECIPE_STATUS.PUBLISHED ? 'зникне з каталогу' : 'не потрапить у каталог';

  return (
    <Modal
      open
      onClose={onClose}
      title="Відхилити рецепт?"
      error={serverError}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" form={formId} variant="danger" loading={isSubmitting}>
            Відхилити
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <p className="text-ink-soft">
          Рецепт <strong className="font-bold text-ink">«{recipe.title}»</strong>
          {recipe.author && <> (автор — {recipe.author.name})</>} {consequence}. Коли автор його
          виправить, рецепт знову потрапить на модерацію.
        </p>
        <TextArea
          label="Причина відхилення"
          required
          hint="автор побачить її у своєму профілі"
          error={errors.reason?.message}
          {...register('reason')}
        />
      </form>
    </Modal>
  );
}
