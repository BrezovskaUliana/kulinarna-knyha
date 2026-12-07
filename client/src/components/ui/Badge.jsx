const TONES = {
  neutral: 'bg-paper-deep text-ink-soft',
  primary: 'bg-primary-soft text-primary-strong',
  success: 'bg-sage-soft text-sage-strong',
  warning: 'bg-saffron-soft text-saffron-strong',
  danger: 'bg-danger-soft text-danger-strong',
};

// Невелика позначка: категорія, статус, роль
export default function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs leading-5 font-semibold ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
