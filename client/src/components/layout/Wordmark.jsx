import { Link } from 'react-router';
import Icon from '../icons/Icon.jsx';

// Логотип — посилання на головну: лимонний кружечок з кухарським ковпаком (нахилений на −10°,
// під курсором пружно повертається на 14°) і назва сайту у два рядки.
// Пробіл між рядками лишається в тексті, тож програма зчитування чує «Кулінарна книга»
export default function Wordmark({ onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="group/logo flex min-h-11 shrink-0 items-center gap-2.5 rounded-full pr-1.5 text-ink no-underline"
    >
      <span className="grid size-12 -rotate-10 place-items-center rounded-full border-3 border-ink bg-lemon [transition:rotate_.5s_var(--ease-spring)] group-hover/logo:rotate-14 max-sm:size-10">
        <Icon name="chef" className="size-8 max-sm:size-[26px]" />
      </span>
      <span className="font-display text-[1.02rem] leading-[0.98] font-black tracking-[-0.02em] max-sm:text-[0.9rem]">
        <span className="block">Кулінарна</span> <span className="block">книга</span>
      </span>
    </Link>
  );
}
