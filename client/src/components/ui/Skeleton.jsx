// Сірий блок-заглушка на місці вмісту, що ще завантажується; розмір задає className
export default function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton rounded-lg ${className}`} />;
}
