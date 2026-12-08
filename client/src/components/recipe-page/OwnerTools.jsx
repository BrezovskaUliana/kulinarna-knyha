import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Pencil, Trash } from 'lucide-react';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import { useToast } from '../ui/Toast.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useShoppingDraft } from '../../hooks/useShoppingDraft.js';
import { deleteRecipe } from '../../services/recipes.js';

const LUCIDE_ICON = 'size-[1.25em] shrink-0';

// Керування рецептом для автора й адміністратора: перейти до редагування або видалити
// після підтвердження у вікні. Після видалення рецепт прибираємо з чернетки списку покупок,
// оновлюємо обране й повертаємося в каталог (замість адреси видаленого рецепта в історії)
export default function OwnerTools({ recipe }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { removeRecipe } = useShoppingDraft();
  const { refresh: refreshFavorites } = useFavorites();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  // Чи відкрите вікно саме зараз (його можна закрити клавішею Esc, поки сервер відповідає):
  // помилку для відкритого вікна показуємо в ньому, для закритого — сповіщенням
  const openRef = useRef(false);

  function openDialog() {
    openRef.current = true;
    setError(null);
    setOpen(true);
  }

  function closeDialog() {
    openRef.current = false;
    setOpen(false);
  }

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      await deleteRecipe(recipe.id);
    } catch (deleteError) {
      setDeleting(false);
      if (openRef.current) setError(deleteError.message);
      else toast.error(deleteError.message);
      return;
    }
    removeRecipe(recipe.id);
    refreshFavorites();
    toast.success(`Рецепт «${recipe.title}» видалено`);
    navigate('/recipes', { replace: true });
  }

  return (
    <div className="screen-only mt-6 flex flex-wrap items-center gap-3 rounded-tile border-[2.5px] border-dashed border-ink/40 px-4 py-3">
      <p className="mr-auto -rotate-1 font-hand text-[1.45rem] leading-none font-bold">
        {user?.id === recipe.author.id ? 'це ваш рецепт' : 'керування рецептом'}
      </p>
      <Button size="sm" to={`/recipes/${recipe.slug}/edit`}>
        <Pencil aria-hidden="true" strokeWidth={2.4} className={LUCIDE_ICON} />
        Редагувати
      </Button>
      <Button size="sm" variant="danger" onClick={openDialog}>
        <Trash aria-hidden="true" strokeWidth={2.4} className={LUCIDE_ICON} />
        Видалити
      </Button>

      <Modal
        open={open}
        onClose={closeDialog}
        title="Видалити рецепт?"
        size="sm"
        error={error}
        footer={
          <>
            <Button variant="ghost" onClick={closeDialog}>
              Скасувати
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Видалити
            </Button>
          </>
        }
      >
        <p className="text-[1.02rem] leading-relaxed">
          Рецепт «<b className="font-extrabold">{recipe.title}</b>» буде видалено назавжди разом з
          його оцінками. Скасувати це не вийде.
        </p>
      </Modal>
    </div>
  );
}
