import { Link } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { useAsync } from '../../hooks/useAsync.js';
import { getCategories } from '../../services/categories.js';
import Button from '../ui/Button.jsx';
import { MAIN_NAV } from './navItems.js';

// Функція оголошена поза компонентом, тож вона стабільна і useAsync не повторює запит
const loadCategories = (signal) => getCategories({ signal });

// Велике «КУЛІНАРНА КНИГА» внизу: кожна літера — окремий елемент, щоб підстрибувати під курсором
const BIG_WORDS = ['Кулінарна', 'книга'];

const COLUMN_TITLE =
  'mb-1 font-display text-[0.82rem] leading-none font-extrabold tracking-[0.1em] text-lemon uppercase';

// Посилання підвалу: щонайменше 44 × 44 px, навіть із коротким словом («Напої»); рожева риска
// під текстом виростає зліва під курсором і з фокусом
function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="group/link inline-flex min-h-11 min-w-11 items-center leading-[1.3] text-paper no-underline transition-colors hover:text-pink"
    >
      <span className="relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-pink after:transition-transform after:duration-300 group-hover/link:after:scale-x-100 group-focus-visible/link:after:scale-x-100">
        {children}
      </span>
    </Link>
  );
}

// Чорний підвал: лимонна скатертина згори, заклик «Зголодніли?», колонки посилань (сітка),
// величезна назва сайту з літерами, що підстрибують, і рядок з авторським правом
export default function Footer() {
  const { user, loading: authLoading } = useAuth();
  const { data: categories } = useAsync(loadCategories);

  return (
    <footer className="site-footer surface-ink mt-16 overflow-hidden md:mt-24">
      <div aria-hidden="true" className="tablecloth-lemon" />

      <div className="page-container grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-[60px] pt-[84px] pb-10 max-lg:grid-cols-1 max-lg:gap-12 max-sm:pt-16 max-sm:pb-[30px]">
        <div>
          <p className="font-display text-[clamp(2.2rem,4.4vw,3.9rem)] leading-[1.02] font-black tracking-[-0.045em]">
            Зголодніли?
            <br />
            <span className="text-lemon">Гайда до плити.</span>
          </p>
          <Button
            variant="lemon"
            size="lg"
            iconAfter="arrow"
            to="/what-to-cook"
            className="mt-8 shadow-pink max-sm:text-left max-sm:leading-[1.2] max-sm:whitespace-normal"
          >
            Що приготувати сьогодні
          </Button>
        </div>

        <nav
          aria-label="Розділи сайту"
          className="grid grid-cols-[1fr_1.6fr_1fr] gap-[30px] max-sm:grid-cols-2"
        >
          <div>
            <h2 className={COLUMN_TITLE}>Сайт</h2>
            <ul>
              {MAIN_NAV.map(({ to, label }) => (
                <li key={to}>
                  <FooterLink to={to}>{label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Категорії приходять із сервера; поки вони вантажаться або якщо запит не вдався,
              колонки немає */}
          {categories?.length > 0 && (
            <div className="max-sm:col-span-full max-sm:row-start-1">
              <h2 className={COLUMN_TITLE}>Категорії</h2>
              <ul className="grid grid-cols-2 gap-x-[18px]">
                {categories.map((category) => (
                  <li key={category.id}>
                    <FooterLink to={`/recipes?category=${category.slug}`}>
                      {category.name}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {!authLoading && (
            <div>
              <h2 className={COLUMN_TITLE}>Акаунт</h2>
              <ul>
                {user ? (
                  <>
                    <li>
                      <FooterLink to="/profile">Мій профіль</FooterLink>
                    </li>
                    <li>
                      <FooterLink to="/recipes/new">Додати рецепт</FooterLink>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <FooterLink to="/login">Увійти</FooterLink>
                    </li>
                    <li>
                      <FooterLink to="/register">Реєстрація</FooterLink>
                    </li>
                  </>
                )}
              </ul>
            </div>
          )}
        </nav>
      </div>

      {/* Назва сайту вже звучить вище, тож цей великий напис лише прикраса: програми зчитування
          його пропускають, а виділити мишею не можна. Суцільна лимонна заливка з рожевою
          тінню (контурний шрифт Unbounded показує внутрішні накладки ліній) */}
      <p
        aria-hidden="true"
        className="mt-[18px] flex justify-center gap-x-[0.3em] font-display text-[7.6vw] leading-[0.92] font-black tracking-[-0.035em] whitespace-nowrap text-lemon uppercase select-none text-shadow-[0.045em_0.045em_0_var(--color-pink)] max-sm:flex-col max-sm:items-center max-sm:text-[11.6vw] max-sm:leading-none"
      >
        {BIG_WORDS.map((word) => (
          <span key={word} className="inline-flex">
            {Array.from(word).map((letter, index) => (
              <span
                key={index}
                className="inline-block [transition:color_.2s,translate_.35s_var(--ease-spring)] hover:translate-y-[-12%] hover:text-sky"
              >
                {letter}
              </span>
            ))}
          </span>
        ))}
      </p>

      <div className="page-container mt-7 flex flex-wrap items-center justify-between gap-3.5 border-t-2 border-paper/20 pt-[26px] pb-[34px] text-[0.92rem] text-paper/80 max-sm:flex-col max-sm:items-start">
        <div className="grid gap-1.5">
          <p>
            © 2026 Кулінарна книга.{' '}
            <span className="ml-1 inline-block -rotate-2 font-hand text-[1.6rem] leading-none font-bold text-lemon">
              Смачного!
            </span>
          </p>
          <p className="max-w-[60ch] text-[0.82rem]">
            Калорійність, білки, жири й вуглеводи страв розраховано за даними USDA FoodData Central
            для кожного інгредієнта.
          </p>
        </div>
        <Button variant="ghost-dark" size="sm" icon="up" href="#top">
          Нагору
        </Button>
      </div>
    </footer>
  );
}
