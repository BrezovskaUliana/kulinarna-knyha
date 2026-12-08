import Skeleton from '../ui/Skeleton.jsx';

// Нахили карток-заглушок — як у сітці рецептів (від −1.5° до 1.5° за порядком)
const CARD_TILTS = ['-1.5deg', '1deg', '-1deg', '1.5deg'];

// Заглушка сторінки, поки вантажиться її код: смугасті блоки на місці заголовка, підзаголовка
// й сітки карток. Самі блоки приховані від програм зчитування — вони чують лише
// «Завантаження сторінки…»
export default function PageSkeleton() {
  return (
    <div className="page-container py-[clamp(32px,5vw,64px)]">
      <span role="status" className="sr-only">
        Завантаження сторінки…
      </span>
      <Skeleton className="h-[clamp(2.4rem,4.6vw,3.9rem)] w-[min(100%,34rem)] rounded-tile border-3 border-ink shadow-sm" />
      <Skeleton className="mt-5 h-6 w-[min(100%,24rem)] rounded-full border-3 border-ink" />
      <div className="mt-[clamp(32px,4vw,52px)] grid grid-cols-4 gap-[26px] max-xl:grid-cols-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {CARD_TILTS.map((tilt, index) => (
          // Четверта картка не поміщається в ряд із трьох (1000–1240 px) — там її немає
          <div
            key={tilt}
            style={{ '--tilt': tilt }}
            className={`tilt ${index === 3 ? 'max-xl:hidden max-lg:block' : ''}`}
          >
            <Skeleton className="aspect-[4/5] rounded-card border-3 border-ink shadow-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
