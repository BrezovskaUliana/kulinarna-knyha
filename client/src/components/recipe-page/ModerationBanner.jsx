import { Hourglass, TriangleExclamationPoint } from 'lucide-react';
import Tape from '../decor/Tape.jsx';
import { StatusBadge } from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';

// Наліпка над карткою для автора й адміністратора, поки рецепт не опубліковано.
// На модерації — абрикосова: рецепт поки бачать лише вони. Відхилений — кораловий,
// з причиною від адміністратора й кнопкою, щоб виправити рецепт
export default function ModerationBanner({ recipe }) {
  const rejected = recipe.status === 'REJECTED';
  const StatusIcon = rejected ? TriangleExclamationPoint : Hourglass;

  return (
    <div
      style={{ '--tilt': '-0.5deg' }}
      className={`tilt screen-only relative mb-12 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-tile border-3 border-ink px-6 py-5 shadow-md max-sm:mb-10 max-sm:px-4 ${rejected ? 'bg-coral' : 'bg-apricot'}`}
    >
      <Tape tone={rejected ? 'lemon' : 'sky'} className="-top-4 right-[14%] rotate-4" />
      <span
        aria-hidden="true"
        className="grid size-14 shrink-0 place-items-center rounded-full border-3 border-ink bg-white shadow-xs max-sm:size-12"
      >
        <StatusIcon strokeWidth={2.4} className="size-7 max-sm:size-6" />
      </span>
      <div className="min-w-0 grow basis-64">
        <StatusBadge status={recipe.status} />
        <p className="mt-2 text-[1.02rem] leading-snug font-semibold">
          {rejected
            ? `Причина: ${recipe.rejectReason || 'адміністратор не вказав причину'}`
            : 'Рецепт ще не опубліковано: його бачать лише автор і адміністратор, доки не перевірять'}
        </p>
      </div>
      {rejected && (
        <Button to={`/recipes/${recipe.slug}/edit`} iconAfter="arrow">
          Виправити рецепт
        </Button>
      )}
    </div>
  );
}
