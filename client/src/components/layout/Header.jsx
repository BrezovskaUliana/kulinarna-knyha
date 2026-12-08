import { Link, NavLink, useLocation } from 'react-router';
import { Squiggle } from '../decor/Doodles.jsx';
import Icon from '../icons/Icon.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import Button from '../ui/Button.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { useToast } from '../ui/Toast.jsx';
import CountBadge from './CountBadge.jsx';
import MobileNav from './MobileNav.jsx';
import UserMenu from './UserMenu.jsx';
import Wordmark from './Wordmark.jsx';
import { HEADER_BAR, ICON_BUTTON, MAIN_NAV, useNavCounters } from './navItems.js';

// Пункт навігації: під курсором — лимонна «пігулка» з контуром, що трохи підіймається.
// Висота щонайменше 44px, щоб у пункт було легко влучити
const NAV_LINK =
  'inline-flex min-h-11 items-center gap-1.5 rounded-full border-[2.5px] border-transparent px-[0.95em] text-[0.98rem] leading-none font-[650] whitespace-nowrap text-ink no-underline [transition:background-color_.2s,border-color_.2s,translate_.2s_var(--ease-spring),box-shadow_.2s] hover:translate-[-2px] hover:border-ink hover:bg-lemon hover:shadow-[3px_3px_0_var(--color-ink)]';

// Липка шапка: прозора смуга, а на ній біла «пігулка» з логотипом, навігацією і входом
// або меню користувача. Своєї заливки шапка не має — головна сторінка заводить під неї
// лимонний перший екран. pointer-events-none пропускає клацання повз «пігулку» до сторінки.
// До 1240 px навігацію замінюють кнопки кошика й мобільного меню
export default function Header() {
  const { user, loading, logout } = useAuth();
  const counters = useNavCounters();
  const toast = useToast();
  const { pathname } = useLocation();

  // Після виходу користувач лишається на тій самій сторінці. Із захищеної сторінки його переводить
  // на вхід ProtectedRoute, тож власний перехід тут лише змагався б із ним
  async function handleLogout() {
    try {
      await logout();
      toast.info('Ви вийшли з облікового запису');
    } catch {
      toast.error('Не вдалося вийти. Спробуйте ще раз');
    }
  }

  let account;
  if (loading) {
    // Нейтральна заглушка розміром із кнопки входу, поки з’ясовуємо, чи користувач увійшов
    account = <Skeleton className="h-11 w-64 rounded-full border-3 border-ink/15" />;
  } else if (user) {
    account = <UserMenu key={pathname} user={user} onLogout={handleLogout} />;
  } else {
    account = (
      <>
        <Button variant="ghost" size="sm" icon="user" to="/login">
          Увійти
        </Button>
        <Button variant="accent" size="sm" to="/register">
          Реєстрація
        </Button>
      </>
    );
  }

  return (
    <header className="site-header pointer-events-none sticky top-0 z-[60] h-(--header-h) px-(--pad) pt-3.5 max-sm:pt-3">
      <div className={HEADER_BAR}>
        <Wordmark />

        <nav aria-label="Основна навігація" className="ml-auto hidden xl:block">
          <ul className="flex gap-1">
            {MAIN_NAV.map(({ to, label, counter }) => (
              <li key={to}>
                <NavLink to={to} className={NAV_LINK}>
                  {({ isActive }) => (
                    <>
                      {/* Поточний розділ підкреслено хвилястою рискою «від руки» */}
                      <span className="relative isolate inline-block">
                        {label}
                        {isActive && <Squiggle />}
                      </span>
                      {counter && <CountBadge {...counters[counter]} />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 xl:flex">{account}</div>

        <div className="ml-auto flex items-center gap-2.5 xl:hidden">
          <Link to="/shopping-list" className={`${ICON_BUTTON} bg-white`}>
            <Icon name="cart" className="size-6 max-sm:size-[21px]" />
            <span className="sr-only">Список покупок</span>
            <CountBadge {...counters.draft} className="absolute -top-2 -right-2" />
          </Link>
          <MobileNav key={pathname} user={user} loading={loading} onLogout={handleLogout} />
        </div>
      </div>
    </header>
  );
}
