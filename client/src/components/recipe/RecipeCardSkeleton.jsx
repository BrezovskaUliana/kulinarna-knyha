import Skeleton from '../ui/Skeleton.jsx';
import { cardLook } from './RecipeCard.jsx';

// Заглушка картки на час завантаження: та сама рамка, колір і нахил, що й у картки на цьому
// місці, а замість фото, назви, рейтингу й нижньої смужки — блоки з «біжучими» смужками
export default function RecipeCardSkeleton({ index = 0 }) {
  const { fill, tilt } = cardLook(index);

  return (
    <div
      aria-hidden="true"
      style={{ '--tilt': tilt }}
      className={`tilt flex h-full flex-col rounded-card border-3 border-ink shadow-md ${fill}`}
    >
      <Skeleton className="mx-2.5 mt-2.5 aspect-[4/3] rounded-tile border-3 border-ink" />
      <div className="flex flex-1 flex-col gap-2 px-4 pt-3.5 pb-4">
        <Skeleton className="h-5 w-4/5 rounded-full" />
        <Skeleton className="mb-3.5 h-[18px] w-1/2 rounded-full" />
        <div className="-mx-4 mt-auto -mb-4 grid grid-cols-2 rounded-b-[23px] border-t-3 border-ink bg-white text-[0.84rem]">
          <div className="flex justify-center px-2 py-[0.78em]">
            <Skeleton className="h-[17px] w-16 rounded-full" />
          </div>
          <div className="flex justify-center border-l-3 border-ink px-2 py-[0.78em]">
            <Skeleton className="h-[17px] w-20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
