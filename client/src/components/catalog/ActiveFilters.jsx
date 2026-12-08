import Button from '../ui/Button.jsx';
import Chip from '../ui/Chip.jsx';

// Увімкнені фільтри над результатами: білі наліпки з ×, кожна прибирає свій фільтр,
// і «Скинути все» в кінці ряду. items — з describeFilters (filters.js). Відступ над рядом
// задає сторінка: без панелі інструментів над ним він не потрібен
export default function ActiveFilters({ items, onRemove, onReset }) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <ul aria-label="Увімкнені фільтри" className="flex min-w-0 flex-wrap gap-2.5">
        {items.map((item) => (
          <li key={item.key}>
            <Chip
              size="sm"
              icon={item.icon}
              removeLabel={item.removeLabel}
              onRemove={() => onRemove(item.change)}
              className="animate-pop"
            >
              {item.label}
            </Chip>
          </li>
        ))}
      </ul>
      <Button variant="ghost" size="sm" onClick={onReset}>
        Скинути все
      </Button>
    </div>
  );
}
