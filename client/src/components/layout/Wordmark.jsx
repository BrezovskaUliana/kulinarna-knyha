import { ChefHat } from 'lucide-react';
import { Link } from 'react-router';

// Назва сайту з іконкою — посилання на головну. `textClassName` дозволяє сховати текст
// (наприклад, у шапці на планшеті), але назва лишається доступною для зчитувачів
export default function Wordmark({ onDark = false, textClassName = '', onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="-mx-1.5 inline-flex shrink-0 items-center gap-2.5 rounded-full px-1.5"
    >
      <span className="grid size-9 place-items-center rounded-full bg-primary text-white shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)]">
        <ChefHat className="size-5" strokeWidth={1.75} />
      </span>
      <span
        className={`font-display text-lg leading-none font-semibold tracking-tight whitespace-nowrap xl:text-xl ${textClassName}`}
      >
        Кулінарна{' '}
        <em className={`font-medium ${onDark ? 'text-primary-soft' : 'text-primary-strong'}`}>
          книга
        </em>
      </span>
    </Link>
  );
}
