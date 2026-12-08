import { useState } from 'react';
import Icon from '../icons/Icon.jsx';
import { useFavorites } from '../../context/FavoritesContext.jsx';

// Вісім промінчиків «вибуху» навколо сердечка, через кожні 45°
const RAYS = [
  'rotate-0',
  'rotate-45',
  'rotate-90',
  'rotate-135',
  'rotate-180',
  'rotate-225',
  'rotate-270',
  'rotate-315',
];

// Велике сердечко біля назви, як на картці: біле коло, в обраному — лимонне з кораловим
// серцем і промінчиками. Назва кнопки стала «В обране», стан передає aria-pressed. Стан спільний
// з картками й шапкою (FavoritesContext), гостя toggle веде на вхід. Місце задає className
export default function FavoriteButton({ recipe, className = '' }) {
  const { isFavorite, toggle, loading } = useFavorites();
  // true після натискання, яким рецепт додають в обране: серце «вибухає», лише коли рецепт
  // справді став обраним, а не під час першого показу сторінки
  const [popped, setPopped] = useState(false);
  const favorite = isFavorite(recipe.id);
  const celebrate = popped && favorite;

  function handleClick() {
    setPopped(!favorite);
    toggle({ id: recipe.id, title: recipe.title });
  }

  return (
    <button
      type="button"
      aria-pressed={favorite}
      aria-label="В обране"
      disabled={loading}
      onClick={handleClick}
      className={`group/fav relative grid size-[62px] shrink-0 place-items-center rounded-full border-3 border-ink bg-white shadow-sm [transition:translate_.14s_var(--ease-spring),box-shadow_.14s,background-color_.2s,opacity_.2s] enabled:hover:translate-0.5 enabled:hover:shadow-xs enabled:active:translate-1 enabled:active:shadow-none disabled:cursor-wait disabled:opacity-60 aria-pressed:bg-lemon max-sm:size-[52px] ${className}`}
    >
      <Icon
        name="heart"
        className={`size-8 transition-colors duration-200 max-sm:size-7 ${favorite ? 'fill-coral' : 'fill-transparent group-enabled/fav:group-hover/fav:fill-coral/35'} ${celebrate ? 'animate-heart' : ''}`}
      />
      {celebrate && (
        // Промінчики розраховано на коло 46 px, тож для більшого кола всю групу збільшено
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 scale-[1.35]">
          {RAYS.map((rotate) => (
            <span
              key={rotate}
              className={`absolute top-1/2 left-1/2 -mt-[5px] -ml-0.5 h-2.5 w-1 animate-burst rounded-[2px] bg-ink opacity-0 ${rotate}`}
            />
          ))}
        </span>
      )}
    </button>
  );
}
