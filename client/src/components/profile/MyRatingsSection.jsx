import { useId, useState } from 'react';
import { pluralize } from '../../utils/format.js';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ErrorState from '../ui/ErrorState.jsx';
import SectionHeader from '../ui/SectionHeader.jsx';
import RatingCard, { RatingCardSkeleton } from './RatingCard.jsx';

// Скільки оцінок видно одразу (три ряди по дві); решту відкриває кнопка
const SHOWN = 6;
const LIST = 'grid gap-x-7 gap-y-8 lg:grid-cols-2';

// Розділ «02 Мої оцінки» на блакитному тлі в горошок: картки оцінок, змінені останніми першими.
// Довгий список згорнуто до шести карток; кнопка розгортає й згортає решту
export default function MyRatingsSection({ ratings, loading, error, onRetry }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  let content;
  if (error) {
    content = (
      <ErrorState
        headingLevel={3}
        title="Не вдалося завантажити ваші оцінки"
        message="Перевірте з’єднання та спробуйте ще раз."
        onRetry={onRetry}
      />
    );
  } else if (loading) {
    content = (
      <>
        <p role="status" className="sr-only">
          Завантажуємо оцінки…
        </p>
        <ul aria-busy="true" className={LIST}>
          {Array.from({ length: 4 }, (_, index) => (
            <RatingCardSkeleton key={index} />
          ))}
        </ul>
      </>
    );
  } else if (ratings.length === 0) {
    content = (
      <EmptyState
        headingLevel={3}
        doodle={<Icon name="star" className="size-12 fill-white" />}
        title="Ще жодної оцінки"
        text="Оцініть страву на сторінці рецепта — зірки й коментар з’являться тут."
        note="смакувало? постав п’ять зірок!"
        action={
          <Button to="/recipes" variant="primary" iconAfter="arrow">
            До каталогу
          </Button>
        }
      />
    );
  } else {
    const hidden = ratings.length - SHOWN;
    const visible = expanded ? ratings : ratings.slice(0, SHOWN);
    content = (
      <>
        <ul id={listId} className={LIST}>
          {visible.map((rating, index) => (
            <RatingCard key={rating.recipe.id} rating={rating} index={index} />
          ))}
        </ul>
        {hidden > 0 && (
          <div className="mt-12 flex justify-center">
            <Button
              aria-expanded={expanded}
              aria-controls={listId}
              iconAfter={expanded ? 'up' : 'plus'}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded
                ? 'Згорнути'
                : `Показати всі ${ratings.length} ${pluralize(ratings.length, ['оцінку', 'оцінки', 'оцінок'])}`}
            </Button>
          </div>
        )}
      </>
    );
  }

  return (
    <section
      aria-labelledby="my-ratings-title"
      className="-mb-16 border-y-3 border-ink bg-dots-sky py-[clamp(64px,8.4vw,120px)] md:-mb-24 print:mb-0"
    >
      <div className="page-container">
        <SectionHeader
          number={2}
          numberTone="pink"
          title="Мої"
          highlight="оцінки"
          squiggleTone="lemon"
          note="що смакувало, а що не дуже"
          id="my-ratings-title"
        />
        {content}
      </div>
    </section>
  );
}
