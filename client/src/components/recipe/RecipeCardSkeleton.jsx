import Skeleton from '../ui/Skeleton.jsx';

// Заглушка картки рецепта на час завантаження — повторює її пропорції
export default function RecipeCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col rounded-3xl bg-surface shadow-card ring-1 ring-line/70"
    >
      <Skeleton className="aspect-[4/3] rounded-t-3xl rounded-b-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <div className="mt-1 flex gap-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="mt-auto h-4 w-32" />
      </div>
    </div>
  );
}
