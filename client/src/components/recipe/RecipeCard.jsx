import { useState } from 'react';
import { Link } from 'react-router';
import { Clock, Flame, Gauge } from 'lucide-react';
import Badge from '../ui/Badge.jsx';
import Rating from '../ui/Rating.jsx';
import { formatDifficulty, formatKcal, formatMinutes } from '../../utils/format.js';

const STATUS_BADGES = {
  PENDING: { tone: 'warning', label: 'На модерації' },
  REJECTED: { tone: 'danger', label: 'Відхилено' },
};

// Заглушка замість фото: «тарілка» з першою літерою назви страви
function photoPlaceholder(title) {
  return (
    <div
      role="img"
      aria-label="Фото страви відсутнє"
      className="grid size-full place-items-center bg-paper-deep bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] bg-[length:14px_14px]"
    >
      <span className="grid size-28 place-items-center rounded-full bg-surface shadow-card ring-8 ring-paper/80">
        <span className="font-display text-5xl text-primary-strong/80 italic">
          {title.trim().charAt(0)}
        </span>
      </span>
    </div>
  );
}

// Картка рецепта для каталогу, головної, обраного, профілю й «Що приготувати».
// Уся картка клікабельна завдяки розтягнутому посиланню в заголовку; `extra` лежить над ним і теж клікабельний
export default function RecipeCard({ recipe, extra, headingLevel = 3 }) {
  const [imageFailed, setImageFailed] = useState(false);
  const Heading = `h${headingLevel}`;
  const status = STATUS_BADGES[recipe.status];

  return (
    <article className="group relative flex h-full flex-col rounded-3xl bg-surface shadow-card ring-1 ring-line/70 transition-shadow duration-300 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-3xl bg-paper-deep">
        {recipe.imageUrl && !imageFailed ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="size-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
          />
        ) : (
          photoPlaceholder(recipe.title)
        )}
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-2">
          {recipe.category && <Badge className="shadow-sm">{recipe.category.name}</Badge>}
          {status && (
            <Badge tone={status.tone} className="ml-auto shadow-sm">
              {status.label}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Heading className="text-xl leading-snug">
          <Link
            to={`/recipes/${recipe.slug}`}
            className="shadow-none outline-hidden transition-colors group-hover:text-primary-strong after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ink"
          >
            {recipe.title}
          </Link>
        </Heading>
        {recipe.description && (
          <p className="mt-2 line-clamp-2 text-sm text-muted">{recipe.description}</p>
        )}

        <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[0.8125rem] font-medium text-ink-soft">
          <div className="flex items-center gap-1.5">
            <dt>
              <Clock className="size-4 text-muted" />
              <span className="sr-only">Час приготування</span>
            </dt>
            <dd>{formatMinutes(recipe.totalMinutes)}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt>
              <Gauge className="size-4 text-muted" />
              <span className="sr-only">Складність</span>
            </dt>
            <dd>{formatDifficulty(recipe.difficulty)}</dd>
          </div>
          {recipe.kcalPerServing !== null && recipe.kcalPerServing !== undefined && (
            <div className="flex items-center gap-1.5">
              <dt>
                <Flame className="size-4 text-muted" />
                <span className="sr-only">Калорійність порції</span>
              </dt>
              <dd>{formatKcal(recipe.kcalPerServing)}</dd>
            </div>
          )}
        </dl>

        <div className="mt-auto pt-4">
          <Rating value={recipe.ratingAvg} count={recipe.ratingCount} size="sm" />
        </div>
        {extra && <div className="relative z-10 mt-4">{extra}</div>}
      </div>
    </article>
  );
}
