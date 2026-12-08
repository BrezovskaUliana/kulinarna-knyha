import { CircleExclamationPoint } from 'lucide-react';

// Повідомлення про помилку з тим самим виглядом, що й під полями (FormField): знак оклику
// в кораловому кружечку й чорний текст. Для груп полів, у яких немає власного FormField
export default function FieldError({ id, className = '', children }) {
  return (
    <p id={id} className={`flex items-start gap-1.5 text-sm font-semibold text-ink ${className}`}>
      <CircleExclamationPoint
        strokeWidth={2.5}
        className="mt-px size-4 shrink-0 fill-coral text-ink"
      />
      {children}
    </p>
  );
}
