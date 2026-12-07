import { Link } from 'react-router';
import Wordmark from './Wordmark.jsx';
import { MAIN_NAV } from './navItems.js';

// Темний підвал: колонки на CSS Grid — про сайт, навігація, джерело даних про харчову цінність
export default function Footer() {
  return (
    <footer className="site-footer surface-ink mt-16 md:mt-24">
      <div className="page-container grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.3fr)] md:gap-12 lg:py-16">
        <div className="sm:col-span-2 md:col-span-1">
          <Wordmark onDark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-muted">
            Домашні рецепти з розрахунком калорійності, підбором страв із того, що є в холодильнику,
            і списком покупок під рукою.
          </p>
        </div>

        <nav aria-label="Розділи сайту">
          <h2 className="eyebrow text-cream-muted">Рецепти</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {MAIN_NAV.map(({ to, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="rounded-sm text-paper decoration-primary-soft/60 underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow text-cream-muted">Харчова цінність</h2>
          <p className="mt-4 text-sm leading-relaxed text-cream-muted">
            Калорійність, білки, жири й вуглеводи страв розраховано за даними USDA FoodData Central
            для кожного інгредієнта.
          </p>
        </div>
      </div>

      <div className="page-container">
        <div className="flex flex-col gap-2 border-t border-paper/10 py-6 text-[0.8125rem] text-cream-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Кулінарна книга</p>
          <p className="font-display text-base text-paper italic">Смачного!</p>
        </div>
      </div>
    </footer>
  );
}
