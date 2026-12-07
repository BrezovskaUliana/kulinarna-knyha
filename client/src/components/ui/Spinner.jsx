const SIZES = {
  sm: 'size-4 border-2',
  md: 'size-7 border-[2.5px]',
  lg: 'size-11 border-[3px]',
};

// Індикатор завантаження; текст мітки чують програми зчитування з екрана
export default function Spinner({ label = 'Завантаження…', size = 'md', className = '' }) {
  return (
    <span role="status" className={`inline-flex items-center justify-center ${className}`}>
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-line border-t-primary ${SIZES[size]}`}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
