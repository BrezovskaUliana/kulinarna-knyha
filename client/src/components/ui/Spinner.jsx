const SIZES = {
  sm: 'size-4 border-2',
  md: 'size-7 border-3',
  lg: 'size-11 border-4',
};

// Індикатор завантаження: чорне кільце з лимонним сегментом робить один оберт за секунду
// (тема має повільне декоративне обертання, тому тривалість задана тут). Текст мітки чують
// програми зчитування з екрана
export default function Spinner({ label = 'Завантаження…', size = 'md', className = '' }) {
  return (
    <span role="status" className={`inline-flex items-center justify-center ${className}`}>
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-ink border-t-lemon [animation-duration:1s] ${SIZES[size] ?? SIZES.md}`}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
