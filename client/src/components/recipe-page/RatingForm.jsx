import { useState } from 'react';
import { Trash } from 'lucide-react';
import Button from '../ui/Button.jsx';
import RatingInput from '../ui/RatingInput.jsx';
import TextArea from '../ui/TextArea.jsx';
import { useToast } from '../ui/Toast.jsx';
import { deleteRating, rateRecipe } from '../../services/ratings.js';

const COMMENT_MAX = 1000;

// Оцінка й коментар користувача, який увійшов і не є автором рецепта. Поля заповнено його
// попередньою оцінкою; нова повністю замінює стару (порожній коментар стирає старий).
// onSaved отримує відповідь сервера (рейтинг, myRating), onDeleted — сигнал про видалення; сторінку оновлює батько
export default function RatingForm({ recipe, onSaved, onDeleted }) {
  const toast = useToast();
  const [value, setValue] = useState(recipe.myRating?.value ?? 0);
  const [comment, setComment] = useState(recipe.myRating?.comment ?? '');
  const [busy, setBusy] = useState(null);
  const [valueError, setValueError] = useState('');

  function handleValueChange(next) {
    setValue(next);
    setValueError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (value < 1) {
      setValueError('Оберіть оцінку: від однієї до п’яти зірок');
      return;
    }
    setBusy('save');
    try {
      const result = await rateRecipe(recipe.id, { value, comment: comment.trim() });
      onSaved(result);
      toast.success(recipe.myRating ? 'Оцінку оновлено' : 'Дякуємо! Оцінку збережено');
    } catch (error) {
      // Зокрема 403 OWN_RECIPE: автор не може оцінити власний рецепт
      toast.error(error.message);
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    setBusy('delete');
    try {
      await deleteRating(recipe.id);
    } catch (error) {
      toast.error(error.message);
      setBusy(null);
      return;
    }
    setValue(0);
    setComment('');
    setBusy(null);
    onDeleted();
    toast.info('Вашу оцінку видалено');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <RatingInput value={value} onChange={handleValueChange} disabled={busy !== null} />
        {valueError && (
          <p role="alert" className="mt-1 text-sm font-semibold text-ink">
            {valueError}
          </p>
        )}
      </div>
      <TextArea
        label="Коментар"
        hint={`Необов’язково, до ${COMMENT_MAX} символів`}
        maxLength={COMMENT_MAX}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        disabled={busy !== null}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" loading={busy === 'save'} disabled={busy !== null}>
          Зберегти оцінку
        </Button>
        {recipe.myRating && (
          <Button
            variant="ghost"
            loading={busy === 'delete'}
            disabled={busy !== null}
            onClick={handleDelete}
          >
            <Trash aria-hidden="true" strokeWidth={2.4} className="size-[1.25em] shrink-0" />
            Видалити мою оцінку
          </Button>
        )}
      </div>
    </form>
  );
}
