import { Link, NavLink, useLocation } from 'react-router';
import { ShoppingBasket } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useShoppingDraft } from '../../hooks/useShoppingDraft.js';
import Button from '../ui/Button.jsx';
import { useToast } from '../ui/Toast.jsx';
import DraftBadge from './DraftBadge.jsx';
import MobileNav from './MobileNav.jsx';
import UserMenu from './UserMenu.jsx';
import Wordmark from './Wordmark.jsx';
import { MAIN_NAV } from './navItems.js';

// На 768 px пункти компактні (лише іконка замість назви сайту), з 1024 px — просторіші
const NAV_LINK =
  'inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-semibold whitespace-nowrap text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-strong lg:px-3 lg:text-sm';

// Липка шапка: назва, навігація (flexbox) і вхід або меню користувача
export default function Header() {
  const { user, loading, logout } = useAuth();
  const { items } = useShoppingDraft();
  const toast = useToast();
  const { pathname } = useLocation();
  const draftCount = items.length;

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
    // Нейтральна заглушка того ж розміру, поки з’ясовуємо, чи користувач увійшов
    account = <span aria-hidden="true" className="h-9 w-44 rounded-full bg-paper-deep/70" />;
  } else if (user) {
    account = <UserMenu key={pathname} user={user} onLogout={handleLogout} />;
  } else {
    account = (
      <>
        <Button to="/login" variant="ghost" size="sm" className="px-3 lg:px-4">
          Увійти
        </Button>
        <Button to="/register" size="sm" className="px-3 lg:px-4">
          Реєстрація
        </Button>
      </>
    );
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="page-container flex h-16 items-center gap-4 lg:h-[4.5rem] lg:gap-6">
        <Wordmark textClassName="md:max-lg:sr-only" />

        <nav aria-label="Основна навігація" className="hidden md:block">
          <ul className="flex items-center gap-0.5 lg:gap-1">
            {MAIN_NAV.map(({ to, label, showDraftCount }) => (
              <li key={to}>
                <NavLink to={to} className={NAV_LINK}>
                  {label}
                  {showDraftCount && <DraftBadge count={draftCount} />}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden items-center gap-1.5 md:flex">{account}</div>

        <div className="ml-auto flex items-center gap-1 md:hidden">
          <Link
            to="/shopping-list"
            className="relative grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-paper-deep"
          >
            <ShoppingBasket className="size-6" strokeWidth={1.75} />
            <span className="sr-only">Список покупок</span>
            <DraftBadge count={draftCount} className="absolute top-0.5 right-0" />
          </Link>
          <MobileNav
            key={pathname}
            user={user}
            loading={loading}
            draftCount={draftCount}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
}
