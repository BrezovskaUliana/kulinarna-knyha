import { Printer } from 'lucide-react';
import Button from '../ui/Button.jsx';
import { useToast } from '../ui/Toast.jsx';
import { useShoppingDraft } from '../../hooks/useShoppingDraft.js';
import { recipePdfUrl } from '../../services/recipes.js';
import { pluralize } from '../../utils/format.js';
import { SERVINGS_ACCUSATIVE } from './recipeLayout.js';

// На телефоні кожна кнопка займає весь рядок, як у макеті
const ACTION = 'max-sm:w-full';

// Дії з рецептом на вибрану кількість порцій: додати до чернетки списку покупок, завантажити
// PDF (сервер рахує ті самі порції) і надрукувати сторінку. На папері цього блока немає
export default function RecipeActions({ recipe, servings }) {
  const { items, addRecipe } = useShoppingDraft();
  const toast = useToast();

  // Рецепт уже в чернетці — addRecipe лише оновлює порції; сповіщення каже, що саме сталося
  function handleAddToShopping() {
    const existing = items.find((item) => item.recipeId === recipe.id);
    addRecipe({ recipeId: recipe.id, slug: recipe.slug, title: recipe.title, servings });

    const portions = `${servings} ${pluralize(servings, SERVINGS_ACCUSATIVE)}`;
    if (!existing) {
      toast.success(`«${recipe.title}» на ${portions} додано до списку покупок`);
    } else if (existing.servings !== servings) {
      toast.success(`У списку покупок «${recipe.title}» тепер на ${portions}`);
    } else {
      toast.info(`«${recipe.title}» на ${portions} уже є у списку покупок`);
    }
  }

  return (
    <div className="screen-only mt-7 flex flex-wrap gap-3.5">
      <Button
        variant="success"
        size="lg"
        icon="cart"
        onClick={handleAddToShopping}
        className={ACTION}
      >
        До списку покупок
      </Button>
      <Button size="lg" icon="download" href={recipePdfUrl(recipe.id, servings)} className={ACTION}>
        <span className="sr-only">Завантажити </span>PDF
      </Button>
      <Button size="lg" onClick={() => window.print()} className={ACTION}>
        <Printer aria-hidden="true" strokeWidth={2.4} className="size-[1.25em] shrink-0" />
        Друк
      </Button>
    </div>
  );
}
