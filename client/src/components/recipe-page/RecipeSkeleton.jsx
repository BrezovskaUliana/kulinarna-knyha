import Skeleton from '../ui/Skeleton.jsx';
import {
  ABOUT_AREA,
  INGREDIENTS_AREA,
  MAIN_COLUMN,
  MEDIA_COLUMN,
  NUTRITION_AREA,
  PAPER_CARD,
  PHOTO_ITEM,
  STEPS_ROW,
  TITLE_AREA,
} from './recipeLayout.js';

const BLOCK = 'border-3 border-ink';
const ROWS = ['w-2/5', 'w-1/3', 'w-1/2', 'w-1/4', 'w-2/5', 'w-1/3'];
const PILLS = ['w-24', 'w-28', 'w-36'];
const TILTS = ['-1deg', '1deg', '-0.8deg'];

// Заглушка, поки вантажиться рецепт: та сама паперова картка з тими самими блоками сітки
// (і тим самим порядком в одній колонці), а на місці назви, фото, опису, інгредієнтів,
// плиток і кроків — смугасті блоки. Програми зчитування чують лише «Завантаження рецепта…»
export default function RecipeSkeleton() {
  return (
    <div className={PAPER_CARD}>
      <span role="status" className="sr-only">
        Завантаження рецепта…
      </span>

      <div className={MAIN_COLUMN}>
        <div className={TITLE_AREA}>
          <Skeleton className="h-4 w-56 rounded-full border-2 border-ink/40" />
          <Skeleton
            className={`mt-6 h-[clamp(2.6rem,5.4vw,4.8rem)] w-4/5 rounded-tile shadow-sm ${BLOCK}`}
          />
          <Skeleton className="mt-5 h-5 w-48 rounded-full border-2 border-ink/40" />
        </div>
        <div className={ABOUT_AREA}>
          <Skeleton className="mt-6 h-4 w-full rounded-full border-2 border-ink/25" />
          <Skeleton className="mt-2.5 h-4 w-11/12 rounded-full border-2 border-ink/25" />
          <Skeleton className="mt-2.5 h-4 w-3/5 rounded-full border-2 border-ink/25" />
          <div className="mt-6 flex flex-wrap gap-2.5">
            {PILLS.map((width) => (
              <Skeleton key={width} className={`h-9 rounded-full ${BLOCK} ${width}`} />
            ))}
          </div>
        </div>
        <div className={INGREDIENTS_AREA}>
          <div className="mt-[34px] flex items-center justify-between gap-4 border-b-3 border-ink pb-4">
            <Skeleton className="h-7 w-40 rounded-tag border-2 border-ink/40" />
            <Skeleton className={`h-[62px] w-[184px] rounded-full shadow-sm ${BLOCK}`} />
          </div>
          {ROWS.map((width, index) => (
            <div
              key={index}
              className="flex items-center gap-3.5 border-b-2 border-dashed border-ink/30 py-3.5"
            >
              <Skeleton className="size-[26px] shrink-0 rounded-[6px] border-3 border-ink" />
              <Skeleton className={`h-4 rounded-full border-2 border-ink/25 ${width}`} />
              <Skeleton className="ml-auto h-7 w-16 rounded-tag border-[2.5px] border-ink" />
            </div>
          ))}
        </div>
      </div>

      <div className={MEDIA_COLUMN}>
        <div style={{ '--tilt': '-1.5deg' }} className={`tilt ${PHOTO_ITEM}`}>
          <Skeleton
            className={`aspect-square rounded-[24px] shadow-[9px_9px_0_var(--color-ink)] ${BLOCK}`}
          />
        </div>
        <div className={`mt-10 ${NUTRITION_AREA}`}>
          <div className="grid grid-cols-4 gap-3 max-sm:grid-cols-2">
            {[0, 1, 2, 3].map((tile) => (
              <Skeleton key={tile} className={`h-[104px] rounded-tile shadow-sm ${BLOCK}`} />
            ))}
          </div>
          <Skeleton className={`mt-[18px] h-10 rounded-full ${BLOCK}`} />
        </div>
      </div>

      <div className={`${STEPS_ROW} border-t-3 border-dashed border-ink pt-[38px]`}>
        <Skeleton className="mb-11 h-7 w-48 rounded-tag border-2 border-ink/40" />
        <div className="grid grid-cols-3 gap-14 max-xl:grid-cols-2 max-sm:grid-cols-1">
          {TILTS.map((tilt, index) => (
            <div
              key={tilt}
              style={{ '--tilt': tilt }}
              className={`tilt ${index === 2 ? 'max-xl:hidden max-sm:block' : ''}`}
            >
              <Skeleton className={`h-44 rounded-[24px] shadow-md ${BLOCK}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
