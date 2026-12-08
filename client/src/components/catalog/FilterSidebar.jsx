import { useId, useLayoutEffect, useRef, useState } from 'react';
import Tape from '../decor/Tape.jsx';
import Icon from '../icons/Icon.jsx';
import Button from '../ui/Button.jsx';
import { FiltersTitle } from './FilterPanel.jsx';

// Панель фільтрів від 1000 px: липка картка під шапкою, не вища за екран. Заголовок і «Скинути
// все» стоять на місці, фільтри між ними прокручуються, а поки нижче ще щось є, низ вкриває
// вуаль з підказкою. Скотч лежить поза карткою, бо вона обрізає вміст
export default function FilterSidebar({ count, canReset, onReset, children }) {
  const titleId = useId();
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const [more, setMore] = useState(false);

  // Чи лишилося щось під видимою частиною: перевіряємо під час прокрутки і коли змінюється
  // висота вікна чи вмісту (підвантажились категорії, відкрились підказки продуктів).
  // Піксель запасу — на дробову прокрутку при масштабуванні сторінки
  useLayoutEffect(() => {
    const box = scrollRef.current;
    const check = () => setMore(box.scrollHeight - box.clientHeight - box.scrollTop > 1);
    check();
    box.addEventListener('scroll', check, { passive: true });
    // Без ResizeObserver (тестове середовище) лишається перевірка під час прокрутки
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    observer?.observe(box);
    observer?.observe(contentRef.current);
    return () => {
      box.removeEventListener('scroll', check);
      observer?.disconnect();
    };
  }, []);

  return (
    <aside
      aria-labelledby={titleId}
      className="sticky top-[calc(var(--header-h)+16px)] max-lg:hidden"
    >
      <Tape tone="sky" className="-top-4 left-1/2 -translate-x-1/2 -rotate-3" />
      <div className="flex max-h-[calc(100dvh-var(--header-h)-40px)] flex-col overflow-hidden rounded-card border-3 border-ink bg-white shadow-lg">
        <div className="shrink-0 border-b-3 border-dashed border-ink px-5 pt-5 pb-3">
          <FiltersTitle id={titleId} count={count} />
        </div>

        {/* scroll-pb-16: елемент, до якого перейшли клавішею Tab, зупиняється над вуаллю */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 scroll-pb-16 overflow-y-auto overscroll-contain px-5 [scrollbar-color:var(--color-ink)_transparent] [scrollbar-width:thin]"
        >
          <div ref={contentRef} className="pt-4 pb-5">
            {children}
          </div>
          {/* Вуаль прилипає до нижнього краю прокрутки; -mt-16 не додає їй висоти вмісту */}
          <div
            aria-hidden="true"
            className={`pointer-events-none sticky bottom-0 -mx-5 -mt-16 flex h-16 items-end justify-center bg-linear-to-t from-white from-40% to-transparent pb-1.5 transition-opacity duration-300 ${more ? '' : 'opacity-0'}`}
          >
            <span className="flex items-center gap-1 font-hand text-[1.15rem] leading-none font-bold">
              ще фільтри нижче
              <Icon name="arrow" className="size-4 rotate-90" />
            </span>
          </div>
        </div>

        {canReset && (
          <div className="shrink-0 border-t-3 border-ink px-5 py-3">
            <Button variant="ghost" size="sm" icon="close" onClick={onReset} className="w-full">
              Скинути все
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
