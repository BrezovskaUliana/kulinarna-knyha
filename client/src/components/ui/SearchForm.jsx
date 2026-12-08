import { useId } from 'react';
import Icon from '../icons/Icon.jsx';
import Button from './Button.jsx';

// lg — велика «пігулка» першого екрана, md — тонша для сторінок (каталог, 404).
// На вузькому екрані кнопка переходить під поле й розтягується на всю ширину;
// тоді лупа стоїть у самому полі, а не в лівому відступі форми
const SIZES = {
  lg: {
    form: 'gap-2 py-[7px] pr-[7px] pl-[58px] shadow-[7px_7px_0_var(--color-ink)] focus-within:shadow-lg max-sm:rounded-[26px] max-sm:p-1.5',
    icon: 'left-5 size-[26px] max-sm:top-[22px] max-sm:left-[18px]',
    input: 'h-[52px] text-[1.08rem] max-sm:h-[50px] max-sm:pl-11',
    // Кнопка в макеті трохи нижча за великий розмір Button (відступ 1em, шрифт 1rem),
    // тому знак ! перебиває ці два значення
    button: { size: 'lg', className: 'py-[1em]! text-base!' },
  },
  md: {
    form: 'gap-1.5 py-[5px] pr-[5px] pl-[50px] shadow-sm focus-within:shadow-md max-sm:rounded-[22px] max-sm:p-[5px]',
    icon: 'left-[18px] size-[22px] max-sm:top-4 max-sm:left-4',
    input: 'h-11 text-base max-sm:pl-10',
    button: { size: 'sm', className: '' },
  },
};

// Форма пошуку рецептів: біла «пігулка» з лупою, полем і чорною кнопкою «Знайти».
// Коли фокус усередині, форма піднімається, тінь росте, а навколо з'являється штрихова рамка:
// вона замінює рамку фокусу самого поля. onSearch отримує текст без пробілів по краях
export default function SearchForm({
  onSearch,
  defaultValue = '',
  label = 'Пошук рецепта за назвою або інгредієнтом',
  placeholder = 'Назва страви або інгредієнт…',
  buttonLabel = 'Знайти',
  size = 'lg',
  className = '',
}) {
  const inputId = useId();
  const styles = SIZES[size] ?? SIZES.lg;

  function handleSubmit(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('q') ?? '';
    onSearch(String(query).trim());
  }

  return (
    <form
      role="search"
      aria-label={label}
      onSubmit={handleSubmit}
      className={`relative flex items-center rounded-full border-3 border-ink bg-white [transition:translate_.2s_var(--ease-spring),box-shadow_.2s] focus-within:translate-[-2px] focus-within:outline-3 focus-within:outline-offset-6 focus-within:outline-ink focus-within:outline-dashed max-sm:flex-wrap ${styles.form} ${className}`}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Icon name="search" className={`pointer-events-none absolute text-ink ${styles.icon}`} />
      <input
        id={inputId}
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        enterKeyHint="search"
        className={`min-w-0 flex-1 bg-transparent font-medium text-ink outline-hidden placeholder:text-ink/70 max-sm:basis-full [&::-webkit-search-cancel-button]:hidden ${styles.input}`}
      />
      <Button
        type="submit"
        variant="primary"
        size={styles.button.size}
        className={`max-sm:flex-1 ${styles.button.className}`}
      >
        {buttonLabel}
      </Button>
    </form>
  );
}
