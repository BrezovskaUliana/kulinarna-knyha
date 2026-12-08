import { useFavorites } from '../../context/FavoritesContext.jsx';
import { useShoppingDraft } from '../../hooks/useShoppingDraft.js';
import { pluralize } from '../../utils/format.js';

// Пункти основної навігації — спільні для шапки, мобільного меню й підвалу.
// counter — який лічильник показати біля пункту (див. useNavCounters)
export const MAIN_NAV = [
  { to: '/recipes', label: 'Каталог' },
  { to: '/what-to-cook', label: 'Що приготувати' },
  { to: '/favorites', label: 'Обране', counter: 'favorites' },
  { to: '/shopping-list', label: 'Список покупок', counter: 'draft' },
];

// Біла «пігулка» шапки: 70px заввишки, на 24px ширша за колонку вмісту, щоб логотип стояв
// урівень із вмістом сторінки. Мобільне меню повторює її на тому самому місці
export const HEADER_BAR =
  'pointer-events-auto mx-auto flex h-[70px] w-[min(100%,calc(var(--maxw)+24px))] items-center gap-[18px] rounded-full border-3 border-ink bg-white px-3 shadow-[5px_5px_0_var(--color-ink)] max-xl:pr-2.5 max-lg:h-[62px] max-sm:h-[58px] max-sm:gap-2.5 max-sm:pl-2';

// Кругла кнопка-іконка шапки (кошик, меню): 48px, на телефоні 44px. Колір тла додає той, хто її ставить
export const ICON_BUTTON =
  'relative grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border-3 border-ink text-ink shadow-[3px_3px_0_var(--color-ink)] [transition:translate_.14s_var(--ease-spring),box-shadow_.14s] hover:translate-[1px] hover:shadow-xs active:translate-[3px] active:shadow-none active:duration-50 max-sm:size-11';

const RECIPE_FORMS = ['рецепт', 'рецепти', 'рецептів'];

// Лічильники біля пунктів «Обране» і «Список покупок»: число для кружечка й текст для програм
// зчитування, бо саме число в кружечку від них приховане
export function useNavCounters() {
  const { count: favorites } = useFavorites();
  const { items } = useShoppingDraft();
  const draft = items.length;

  return {
    favorites: {
      count: favorites,
      srText: `, в обраному ${favorites} ${pluralize(favorites, RECIPE_FORMS)}`,
    },
    draft: {
      count: draft,
      srText: `, у чернетці ${draft} ${pluralize(draft, RECIPE_FORMS)}`,
    },
  };
}
