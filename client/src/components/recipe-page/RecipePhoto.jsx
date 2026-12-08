import { useState } from 'react';
import { Steam } from '../decor/Doodles.jsx';
import Sticker from '../decor/Sticker.jsx';
import CategoryIcon from '../icons/CategoryIcon.jsx';
import { formatNumber } from '../../utils/format.js';
import { PHOTO_ITEM } from './recipeLayout.js';

// Кругла лимонна наліпка з часом приготування: до 100 хв — хвилини, далі — години з однією
// десятою. Точний час є в «пігулці» біля назви, тож наліпку від програм зчитування сховано.
// Вона гойдається, а пунктирне кільце всередині повільно обертається
function TimeStamp({ minutes }) {
  const inHours = minutes >= 100;

  return (
    <span
      aria-hidden="true"
      className="sticker absolute -top-[26px] -right-[18px] z-3 grid size-[112px] animate-bob rotate-10 place-content-center rounded-full border-3 border-ink bg-lemon text-center text-[0.95rem] leading-none font-bold shadow-sm [animation-duration:5s] max-sm:-top-5 max-sm:-right-2 max-sm:size-[86px]"
    >
      <span className="absolute inset-[7px] animate-spin rounded-full border-2 border-dashed border-ink [animation-duration:14s]" />
      <b className="block font-display text-[2.3rem] leading-[0.95] font-black max-sm:text-[1.8rem]">
        {inHours ? formatNumber(minutes / 60, 1) : Math.round(minutes)}
      </b>
      {inHours ? 'год' : 'хв'}
    </span>
  );
}

// Фото страви: нахилена рамка з товстим контуром і жорсткою тінню, наліпка з часом угорі праворуч,
// «Легко!» внизу ліворуч (лише для легких) і підпис автора знімка. Без фото чи якщо воно не завантажилося —
// «тарілка» з малюнком категорії. На телефоні на кут фото заходить сердечко з блока назви (HEART_ON_PHOTO)
export default function RecipePhoto({ recipe }) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(recipe.imageUrl) && !failed;

  return (
    <figure className={`${PHOTO_ITEM} print:max-w-[9cm]`}>
      <div className="relative">
        <Steam className="absolute -top-[76px] left-[38%] z-2 h-[90px] w-[120px] -translate-x-1/2 text-ink max-lg:hidden" />
        <div
          style={{ '--tilt': '-1.5deg' }}
          className="tilt overflow-hidden rounded-[24px] border-3 border-ink bg-white shadow-[9px_9px_0_var(--color-ink)] max-sm:shadow-[6px_6px_0_var(--color-ink)]"
        >
          {showImage ? (
            <img
              src={recipe.imageUrl}
              alt={recipe.title}
              width="1200"
              height="1200"
              fetchPriority="high"
              onError={() => setFailed(true)}
              className="block aspect-square w-full object-cover"
            />
          ) : (
            <div
              role="img"
              aria-label="Фото страви відсутнє"
              className="grid aspect-square place-items-center bg-[radial-gradient(rgb(18_18_18/0.14)_1.5px,transparent_1.6px)] bg-size-[18px_18px]"
            >
              <span className="grid aspect-square w-2/5 place-items-center rounded-full border-3 border-ink bg-white shadow-sm">
                <CategoryIcon slug={recipe.category.slug} className="w-3/5" />
              </span>
            </div>
          )}
        </div>
        <TimeStamp minutes={recipe.totalMinutes} />
        {recipe.difficulty === 'EASY' && (
          <Sticker
            aria-hidden="true"
            tone="lime"
            size="lg"
            rotate={-9}
            className="absolute bottom-[30px] -left-4 z-3 rounded-[14px]! max-sm:-left-2"
          >
            Легко!
          </Sticker>
        )}
      </div>
      {showImage && recipe.imageCredit && (
        <figcaption className="mt-5 text-[0.8rem] leading-snug text-ink-soft">
          {recipe.imageCredit}
        </figcaption>
      )}
    </figure>
  );
}
